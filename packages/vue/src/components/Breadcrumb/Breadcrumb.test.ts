import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Breadcrumb from "./Breadcrumb.vue";

describe("Breadcrumb", () => {
  it("nav + ol 结构；中间层级为链接；当前页 aria-current 不可点", () => {
    render(Breadcrumb, {
      props: {
        items: [
          { key: "1", title: "首页", href: "/" },
          { key: "2", title: "藏品" },
          { key: "3", title: "宋画" },
        ],
      },
    });
    expect(screen.getByRole("navigation", { name: "面包屑" })).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/");
    const current = screen.getByText("宋画");
    expect(current).toHaveClass("ax-breadcrumb__current");
    expect(current).toHaveAttribute("aria-current", "page");
  });

  it("无 href 的中间层级渲染为按钮", async () => {
    const onClick = vi.fn();
    render(Breadcrumb, {
      props: {
        items: [
          { key: "1", title: "一级", onClick },
          { key: "2", title: "二级" },
        ],
      },
    });
    await userEvent.click(screen.getByRole("button", { name: "一级" }));
    expect(onClick).toHaveBeenCalled();
  });

  it("> 4 级折叠中间层级为「…」展开按钮，点击展开全部", async () => {
    render(Breadcrumb, {
      props: {
        items: [1, 2, 3, 4, 5].map((i) => ({ key: String(i), title: `层级${i}` })),
      },
    });
    // 折叠态：首项 + … + 末两项
    expect(screen.queryByText("层级2")).toBeNull();
    expect(screen.queryByText("层级3")).toBeNull();
    const expand = screen.getByRole("button", { name: "展开被折叠的层级" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(expand);
    expect(screen.getByText("层级2")).toBeInTheDocument();
    expect(screen.getByText("层级3")).toBeInTheDocument();
    expect(document.querySelector(".ax-breadcrumb__expand")).toBeNull();
  });

  it("4 级不折叠", () => {
    render(Breadcrumb, {
      props: { items: [1, 2, 3, 4].map((i) => ({ key: String(i), title: `层级${i}` })) },
    });
    expect(screen.getByText("层级2")).toBeInTheDocument();
    expect(document.querySelector(".ax-breadcrumb__expand")).toBeNull();
  });

  it("collapseAfter 自定义阈值（总级数仍需 ≥ 4）", () => {
    render(Breadcrumb, {
      props: { items: [1, 2, 3, 4, 5].map((i) => ({ key: String(i), title: `层级${i}` })), collapseAfter: 2 },
    });
    expect(screen.queryByText("层级2")).toBeNull();
    expect(screen.queryByText("层级3")).toBeNull();
    expect(document.querySelector(".ax-breadcrumb__expand")).not.toBeNull();
  });

  it("总级数不足 4 时始终全量展示", () => {
    render(Breadcrumb, {
      props: { items: [1, 2, 3].map((i) => ({ key: String(i), title: `层级${i}` })), collapseAfter: 2 },
    });
    expect(screen.getByText("层级1")).toBeInTheDocument();
    expect(document.querySelector(".ax-breadcrumb__expand")).toBeNull();
  });
});
