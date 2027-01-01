import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Tabs from "./Tabs.svelte";

describe("Tabs", () => {
  const items = [
    { key: "a", label: "山水", content: "山水内容" },
    { key: "b", label: "花鸟", content: "花鸟内容" },
    { key: "c", label: "人物" },
    { key: "d", label: "书法", disabled: true },
  ];

  it("渲染 tablist / tab 语义，默认选中第一项", () => {
    render(Tabs, { props: { items } });
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    const first = screen.getByRole("tab", { name: "山水" });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(first).toHaveClass("is-active");
    expect(screen.getByRole("tab", { name: "花鸟" })).toHaveAttribute("aria-selected", "false");
  });

  it("非受控点击切换选中并回调 onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Tabs, { props: { items, onChange } });
    const bird = screen.getByRole("tab", { name: "花鸟" });
    await user.click(bird);
    expect(bird).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "山水" })).toHaveAttribute("aria-selected", "false");
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("受控时不自行切换，只回调", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Tabs, { props: { items, activeKey: "a", onChange } });
    await user.click(screen.getByRole("tab", { name: "花鸟" }));
    expect(screen.getByRole("tab", { name: "山水" })).toHaveAttribute("aria-selected", "true");
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("禁用页签不可点，选中类不出现", () => {
    render(Tabs, { props: { items } });
    const calligraphy = screen.getByRole("tab", { name: "书法" });
    expect(calligraphy).toBeDisabled();
    expect(calligraphy).not.toHaveClass("is-active");
  });

  it("方向键在可用页签间漫游，跳过禁用项", async () => {
    const user = userEvent.setup();
    render(Tabs, { props: { items } });
    const first = screen.getByRole("tab", { name: "山水" });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "花鸟" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "人物" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    // 书法已禁用，循环回到第一项
    expect(screen.getByRole("tab", { name: "山水" })).toHaveFocus();
  });

  it("content 渲染为 tabpanel 且与页签通过 id 关联", async () => {
    const user = userEvent.setup();
    render(Tabs, { props: { items } });
    // 收起的 tabpanel 带 hidden 属性，role 查询会排除，按序取 DOM 节点
    const panels = document.querySelectorAll("[role='tabpanel']");
    expect(panels.length).toBe(2);
    const panelA = panels[0] as HTMLElement;
    expect(panelA).toHaveAttribute("aria-labelledby", screen.getByRole("tab", { name: "山水" }).id);
    expect(panelA).not.toHaveAttribute("hidden");
    expect(panels[1]).toHaveAttribute("hidden");
    await user.click(screen.getByRole("tab", { name: "花鸟" }));
    expect(panels[1]).not.toHaveAttribute("hidden");
    expect(panelA).toHaveAttribute("hidden");
  });

  it("无 content 的页签不渲染面板", () => {
    render(Tabs, { props: { items } });
    expect(document.querySelectorAll("[role='tabpanel']").length).toBe(2);
  });
});
