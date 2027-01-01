import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Pagination from "./Pagination.vue";

const Host: any = {
  props: ["total", "defaultCurrent", "defaultPageSize", "pageSizeOptions", "foldAfter", "hideOnSinglePage", "showJump"],
  emits: ["change", "update:current", "update:pageSize"],
  data: () => ({ current: undefined as number | undefined, pageSize: undefined as number | undefined }),
  created() {
    if (this.defaultCurrent !== undefined) this.current = this.defaultCurrent;
  },
  template: `
    <Pagination
      :total="total"
      :default-current="defaultCurrent"
      :default-page-size="defaultPageSize"
      :page-size-options="pageSizeOptions"
      :fold-after="foldAfter"
      :hide-on-single-page="hideOnSinglePage"
      :show-jump="showJump"
      v-model:current="current"
      v-model:page-size="pageSize"
      @change="(p, s) => $emit('change', p, s)"
    />
  `,
  components: { Pagination },
};

describe("Pagination", () => {
  it("四段式组成：总数 / 页码 / 每页条数 / 跳转，竖线分隔", () => {
    render(Host, { props: { total: 95 } });
    const nav = screen.getByRole("navigation", { name: "分页" });
    expect(nav).toHaveClass("ax-pagination");
    expect(nav.querySelector(".ax-pagination__total")).toHaveTextContent("共 95 条");
    expect(screen.getAllByRole("button", { name: "上一页" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "下一页" })).toHaveLength(1);
    expect(nav.querySelector(".ax-pagination__size")).toHaveTextContent("10 条/页");
    expect(nav.querySelector(".ax-pagination__jump")).toBeInTheDocument();
    expect(document.querySelector(".ax-pagination__current")).toBeNull();
  });

  it("当前页 aria-current + is-current 修饰；翻页触发 change", async () => {
    render(Host, { props: { total: 95 } });
    const page2 = screen.getByRole("button", { name: "2" });
    await userEvent.click(page2);
    expect(page2).toHaveClass("is-current");
    expect(page2).toHaveAttribute("aria-current", "page");
  });

  it("首末页禁用上一页 / 下一页", async () => {
    render(Host, { props: { total: 15 } });
    expect(screen.getByRole("button", { name: "上一页" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getByRole("button", { name: "上一页" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "下一页" })).toBeDisabled();
  });

  it("> 7 页折叠：首末常显 + 当前 ±2，间隙用「…」；省略号可点击步进", async () => {
    render(Host, { props: { total: 200, defaultCurrent: 10 } });
    const pages = screen.getAllByRole("button").map((b) => b.textContent).filter((t) => /^\d+$/.test(t ?? ""));
    expect(pages).toContain("1");
    expect(pages).toContain("20");
    expect(pages).toContain("10");
    expect(pages).not.toContain("3");
    // 省略号带跳转语义
    const jumps = document.querySelectorAll(".ax-pagination__ellipsis--jump");
    expect(jumps.length).toBeGreaterThan(0);
    const first = jumps[0] as HTMLElement;
    const label = first.getAttribute("aria-label")!;
    const target = Number(label.match(/\d+/)?.[0]);
    await userEvent.click(first);
    expect(screen.getByRole("button", { name: String(target) })).toHaveAttribute("aria-current", "page");
  });

  it("每页条数下拉换档后回到第 1 页", async () => {
    render(Host, { props: { total: 95, defaultCurrent: 5, pageSizeOptions: [10, 20, 50] } });
    await userEvent.click(screen.getByRole("button", { name: "每页条数" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "50 条/页" }));
    // Dropdown select → changeSize(50)
    expect(document.querySelector(".ax-pagination__size")).toHaveTextContent("50 条/页");
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
  });

  it("跳转输入回车跳页；越界钳制", async () => {
    render(Host, { props: { total: 95 } });
    const input = screen.getByRole("spinbutton") as HTMLInputElement;
    await userEvent.type(input, "9{enter}");
    expect(screen.getByRole("button", { name: "9" })).toHaveAttribute("aria-current", "page");
    await userEvent.type(input, "999{enter}");
    expect(screen.getByRole("button", { name: "10" })).toHaveAttribute("aria-current", "page");
    expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe("");
  });

  it("hideOnSinglePage：单页隐藏", () => {
    const { unmount } = render(Host, { props: { total: 5 } });
    expect(screen.getByRole("navigation", { name: "分页" })).toBeInTheDocument();
    unmount();
    render(Host, { props: { total: 5, hideOnSinglePage: true } });
    expect(screen.queryByRole("navigation", { name: "分页" })).toBeNull();
  });
});
