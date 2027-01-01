import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Link from "./Link.vue";

describe("Link", () => {
  it("默认为正文内下划线形态，无箭头", () => {
    render(Link, { attrs: { href: "#a" }, slots: { default: "查看详情" } });
    const link = screen.getByRole("link", { name: "查看详情" });
    expect(link).toHaveClass("ax-link");
    expect(link).not.toHaveClass("ax-link--standalone");
    expect(link.querySelector(".ax-link__arrow")).toBeNull();
  });

  it("独立链接：standalone 类 + 行尾箭头", () => {
    render(Link, {
      props: { standalone: true },
      attrs: { href: "#a" },
      slots: { default: "查看详情" },
    });
    const link = screen.getByRole("link", { name: "查看详情" });
    expect(link).toHaveClass("ax-link--standalone");
    expect(link.querySelector(".ax-link__arrow")).not.toBeNull();
  });

  it("外部链接：自动补 target=_blank 与 rel=noopener noreferrer", () => {
    render(Link, {
      props: { external: true },
      attrs: { href: "https://example.com" },
      slots: { default: "外部" },
    });
    const link = screen.getByRole("link", { name: "外部" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("使用方显式传入的 target / rel 优先于默认值", () => {
    render(Link, {
      props: { external: true },
      attrs: { href: "https://example.com", target: "named", rel: "external" },
      slots: { default: "外部" },
    });
    const link = screen.getByRole("link", { name: "外部" });
    expect(link).toHaveAttribute("target", "named");
    expect(link).toHaveAttribute("rel", "external");
  });

  it("非外部链接不改动 target / rel", () => {
    render(Link, { attrs: { href: "#a" }, slots: { default: "内部" } });
    const link = screen.getByRole("link", { name: "内部" });
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("rel");
  });

  it("键盘与语义：原生 a 可 Tab 聚焦、Enter 触发点击", async () => {
    const onClick = vi.fn();
    render(Link, { attrs: { href: "#a", onClick }, slots: { default: "帮助文档" } });
    const link = screen.getByRole("link", { name: "帮助文档" });
    // 可访问名称来自文本内容
    expect(link.tagName.toLowerCase()).toBe("a");
    link.focus();
    expect(document.activeElement).toBe(link);
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
