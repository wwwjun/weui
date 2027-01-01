import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Tabs from "./Tabs.vue";

const items = [
  { key: "a", label: "总览", content: "总览面板" },
  { key: "b", label: "明细", content: "明细面板" },
  { key: "c", label: "日志" },
];

describe("Tabs", () => {
  it("role=tablist/tab 结构；缺省选中第一项", () => {
    render(Tabs, { props: { items } });
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("tabindex", "0");
    expect(tabs[1]).toHaveAttribute("tabindex", "-1");
  });

  it("面板以 id 关联并 hidden 切换；无 content 的项不渲染面板", () => {
    render(Tabs, { props: { items } });
    const panels = document.querySelectorAll("[role='tabpanel']");
    expect(panels).toHaveLength(2);
    const active = screen.getByRole("tab", { name: "总览" });
    const panel = document.getElementById(active.getAttribute("aria-controls")!)!;
    expect(panel).not.toHaveAttribute("hidden");
    expect(panel).toHaveTextContent("总览面板");
  });

  it("点击切换选中并触发 change", async () => {
    const onChange = vi.fn();
    render(Tabs, { props: { items, onChange } });
    await userEvent.click(screen.getByRole("tab", { name: "明细" }));
    expect(screen.getByRole("tab", { name: "明细" })).toHaveAttribute("aria-selected", "true");
    expect(onChange).toHaveBeenCalledWith("b");
    const panels = document.querySelectorAll("[role='tabpanel']");
    expect(panels[1]).not.toHaveAttribute("hidden");
  });

  it("disabled 项不可点", async () => {
    render(Tabs, {
      props: { items: [{ key: "a", label: "可用" }, { key: "b", label: "禁用", disabled: true }] },
    });
    const disabled = screen.getByRole("tab", { name: "禁用" });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(disabled).toHaveAttribute("aria-selected", "false");
  });

  it("左右键漫游选中（roving tabindex）", async () => {
    render(Tabs, { props: { items } });
    const first = screen.getByRole("tab", { name: "总览" });
    first.focus();
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await Promise.resolve();
    const second = screen.getByRole("tab", { name: "明细" });
    expect(document.activeElement).toBe(second);
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("defaultActiveKey 指定初始选中", () => {
    render(Tabs, { props: { items, defaultActiveKey: "b" } });
    expect(screen.getByRole("tab", { name: "明细" })).toHaveAttribute("aria-selected", "true");
  });

  it("#panel-<key> 插槽渲染复杂面板", () => {
    render(Tabs, {
      props: { items: [{ key: "a", label: "页签" }] },
      slots: { "panel-a": "插槽面板内容" },
    });
    const panel = document.querySelector("[role='tabpanel']")!;
    expect(panel).toHaveTextContent("插槽面板内容");
  });
});
