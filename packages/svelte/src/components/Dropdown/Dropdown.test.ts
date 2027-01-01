import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Dropdown.test.harness.svelte";

const items = [
  { key: "edit", label: "编辑" },
  { key: "copy", label: "复制" },
  { key: "delete", label: "删除", danger: true },
];

describe("Dropdown", () => {
  it("点击触发器打开面板；aria-expanded 同步", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { items } });
    const trigger = screen.getByRole("button", { name: "操作" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("选中项回调并自动关闭", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(Harness, { props: { items, onSelect, defaultOpen: true } });
    await user.click(screen.getByRole("menuitem", { name: "编辑" }));
    expect(onSelect).toHaveBeenCalledWith("edit");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("危险项标记 danger 类；disabled 不触发", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(Harness, {
      props: { items: [...items, { key: "off", label: "停用", disabled: true }], onSelect, defaultOpen: true },
    });
    expect(screen.getByRole("menuitem", { name: "删除" })).toHaveClass("ax-dropdown__item--danger");
    const disabled = screen.getByRole("menuitem", { name: "停用" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("上下键在菜单项间漫游", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { items, defaultOpen: true } });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "编辑" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "复制" }));
    await user.keyboard("{ArrowUp}{ArrowUp}");
    // 循环回末项（跳过不了危险项，危险项可聚焦）
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "删除" }));
  });

  it("Esc 关闭且焦点回触发器", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { items, defaultOpen: true } });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "操作" }));
  });

  it("点击外部关闭", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { items, defaultOpen: true } });
    const outside = document.createElement("button");
    outside.type = "button";
    outside.textContent = "外部";
    document.body.appendChild(outside);
    await user.click(outside);
    expect(screen.queryByRole("menu")).toBeNull();
    outside.remove();
  });

  it("arrow：触发器右侧有箭头，点箭头开合、展开转 180°", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { items, arrow: true } });
    const trigger = screen.getByRole("button", { name: "操作" });
    const arrow = trigger.parentElement!.querySelector(".ax-dropdown__arrow")!;
    expect(arrow).toBeInTheDocument();
    // 点箭头打开
    await user.click(arrow);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    // 再点箭头关闭
    await user.click(arrow);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
    // 点触发器本体仍然开合（不与箭头区域双重触发）
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
