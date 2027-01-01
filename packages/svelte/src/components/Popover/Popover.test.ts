import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Popover.test.harness.svelte";

describe("Popover", () => {
  it("点击触发器开合；aria-expanded 同步", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { title: "装裱说明", content: "以宋锦包边。" } });
    const trigger = screen.getByRole("button", { name: "更多" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("装裱说明")).toBeInTheDocument();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("装裱说明")).toBeNull();
  });

  it("Esc 与点击外部关闭并回触 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Harness, { props: { content: "内容", defaultOpen: true, onOpenChange } });
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await user.click(screen.getByRole("button", { name: "更多" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    const outside = document.createElement("button");
    outside.type = "button";
    outside.textContent = "外部";
    document.body.appendChild(outside);
    await user.click(outside);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    outside.remove();
  });

  it("关闭态不下发 controls；打开后 controls 指向面板", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { title: "装裱说明", content: "以宋锦包边。" } });
    const trigger = screen.getByRole("button", { name: "更多" });
    expect(trigger).not.toHaveAttribute("aria-controls");
    await user.click(trigger);
    const panelId = trigger.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    expect(document.getElementById(panelId!)).not.toBeNull();
    // 关闭后再次移除，不留悬空引用
    await user.click(trigger);
    expect(trigger).not.toHaveAttribute("aria-controls");
  });

  it("受控模式：open=false 不渲染面板，点击触发器不改状态", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { content: "内容", open: false, onOpenChange: vi.fn() } });
    await user.click(screen.getByRole("button", { name: "更多" }));
    expect(screen.queryByText("内容")).toBeNull();
  });
});
