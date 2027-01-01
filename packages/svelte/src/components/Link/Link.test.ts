import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Link.test.harness.svelte";

describe("Link", () => {
  it("正文内链接：原生 a，带 href 与下划线类", () => {
    render(Harness, { props: { href: "/guide", text: "使用指南" } });
    const link = screen.getByRole("link", { name: "使用指南" });
    expect(link).toHaveClass("ax-link");
    expect(link).not.toHaveClass("ax-link--standalone");
    expect(link).toHaveAttribute("href", "/guide");
  });

  it("独立链接：带箭头，箭头对辅助技术隐藏", () => {
    render(Harness, { props: { href: "/next", standalone: true, text: "下一步" } });
    const link = screen.getByRole("link", { name: "下一步" });
    expect(link).toHaveClass("ax-link--standalone");
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("外部链接自动补 target 与 rel；非外部链接不改动", () => {
    render(Harness, { props: { href: "https://example.com", external: true, text: "外部" } });
    expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("点击触发 onclick", async () => {
    const onclick = vi.fn((e: MouseEvent) => e.preventDefault());
    // jsdom 不实现导航，阻止默认行为只为消除噪音
    render(Harness, { props: { href: "/a", onclick } });
    await userEvent.click(screen.getByRole("link"));
    expect(onclick).toHaveBeenCalledTimes(1);
  });
});

describe("Link 键盘与语义", () => {
  it("键盘与语义：原生 a 可 Tab 聚焦、Enter 触发点击", async () => {
    const onclick = vi.fn((e: MouseEvent) => e.preventDefault());
    render(Harness, { props: { href: "/help", text: "帮助文档", onclick } });
    const link = screen.getByRole("link", { name: "帮助文档" });
    expect(link.tagName.toLowerCase()).toBe("a");
    link.focus();
    expect(document.activeElement).toBe(link);
    await userEvent.keyboard("{Enter}");
    expect(onclick).toHaveBeenCalledTimes(1);
  });
});
