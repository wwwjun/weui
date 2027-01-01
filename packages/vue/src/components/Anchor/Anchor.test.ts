import { render, screen, fireEvent } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import Anchor from "./Anchor.vue";
import type { AnchorItem } from "./Anchor.vue";

const items: AnchorItem[] = [
  { key: "a", title: "第一章", href: "#sec-a" },
  { key: "b", title: "第二章", href: "#sec-b" },
  { key: "c", title: "小节", href: "#sec-c" },
];

const itemsWithChildren: AnchorItem[] = [
  ...items,
  { key: "g", title: "子条目", href: "#sec-c", children: [{ key: "g1", title: "孙条目", href: "#sec-b" }] },
];

describe("Anchor", () => {
  let scrollIntoViewMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // jsdom 未实现 scrollIntoView，手动挂桩
    scrollIntoViewMock = vi.fn();
    (HTMLElement.prototype as unknown as { scrollIntoView: unknown }).scrollIntoView = scrollIntoViewMock;
  });

  afterEach(() => {
    delete (HTMLElement.prototype as unknown as { scrollIntoView?: unknown }).scrollIntoView;
  });

  it("渲染两级目录；当前项有 aria-current", async () => {
    render(Anchor, { props: { items: itemsWithChildren } });
    // onMounted 内联动高亮更新为异步渲染，等微任务刷完
    await nextTick();
    const nav = screen.getByRole("navigation", { name: "页面目录" });
    // 3 个一级 + 1 个二级父项 + 1 个二级子项
    expect(nav.querySelectorAll("a")).toHaveLength(5);
    // 未滚动前默认高亮第一个
    expect(screen.getByText("第一章")).toHaveAttribute("aria-current");
    expect(screen.getByText("第二章")).not.toHaveAttribute("aria-current");
  });

  it("点击平滑滚动到目标区块并立即切换高亮", async () => {
    render(Anchor, {
      props: { items: items },
      attrs: {},
    });
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<div id="sec-a">甲</div><div id="sec-b">乙</div><div id="sec-c">丙</div>',
    );
    const link = screen.getByText("第二章");
    await fireEvent.click(link);
    expect(scrollIntoViewMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    expect(screen.getByText("第二章")).toHaveAttribute("aria-current");
    expect(screen.getByText("第一章")).not.toHaveAttribute("aria-current");
    // 清理插入的区块
    document.getElementById("sec-a")?.remove();
    document.getElementById("sec-b")?.remove();
    document.getElementById("sec-c")?.remove();
  });

  it("reduced-motion 下滚动退化为 auto", async () => {
    const matchMedia = vi.spyOn(window, "matchMedia");
    matchMedia.mockImplementation(((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia);
    render(Anchor, { props: { items: items } });
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<div id="sec-a">甲</div><div id="sec-b">乙</div><div id="sec-c">丙</div>',
    );
    await fireEvent.click(screen.getByText("第二章"));
    expect(scrollIntoViewMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }));
    matchMedia.mockRestore();
    document.getElementById("sec-a")?.remove();
    document.getElementById("sec-b")?.remove();
    document.getElementById("sec-c")?.remove();
  });

  it("滚动联动高亮：取偏移线以上最后一个区块，change 通知", async () => {
    const onChange = vi.fn();
    render({
      setup() {
        return () => [
          h("div", { id: "sec-a" }, "甲"),
          h("div", { id: "sec-b" }, "乙"),
          h(Anchor, { items: items.slice(0, 2), onChange }),
        ];
      },
    });
    // 全部区块都在偏移线以上 → 当前为最后一个
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const top = this.id === "sec-a" ? 10 : 50;
      return { top, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    await fireEvent.scroll(window);
    expect(screen.getByText("第二章")).toHaveAttribute("aria-current");
    expect(onChange).toHaveBeenLastCalledWith("b");
    // 滚回顶部：只有第一章进入偏移线 → 回到第一章
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const top = this.id === "sec-a" ? 10 : 400;
      return { top, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    await fireEvent.scroll(window);
    expect(screen.getByText("第一章")).toHaveAttribute("aria-current");
    expect(onChange).toHaveBeenLastCalledWith("a");
  });
});
