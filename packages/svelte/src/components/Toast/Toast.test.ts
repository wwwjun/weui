import { render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Toast from "./Toast.svelte";

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("open 渲染 role=status；关闭后卸载", async () => {
    const { rerender } = render(Toast, { props: { open: true, content: "已存入草稿匣" } });
    expect(screen.getByRole("status")).toHaveTextContent("已存入草稿匣");
    rerender({ open: false, content: "已存入草稿匣" });
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("非受控：duration 到点自动关闭并回触 onOpenChange", async () => {
    const onOpenChange = vi.fn();
    render(Toast, { props: { defaultOpen: true, duration: 50, content: "复制成功", onOpenChange } });
    await new Promise((r) => setTimeout(r, 120));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("duration 可覆盖", async () => {
    const onOpenChange = vi.fn();
    render(Toast, { props: { defaultOpen: true, duration: 50, content: "快捷", onOpenChange } });
    await new Promise((r) => setTimeout(r, 120));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("duration=0 不自动消失", async () => {
    const onOpenChange = vi.fn();
    render(Toast, { props: { defaultOpen: true, duration: 0, content: "常驻", onOpenChange } });
    await new Promise((r) => setTimeout(r, 120));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("closable：关闭按钮点击后关闭并回触 onOpenChange(false)", async () => {
    const onOpenChange = vi.fn();
    render(Toast, { props: { defaultOpen: true, closable: true, content: "可关闭", onOpenChange } });
    const close = screen.getByRole("button", { name: "关闭" });
    close.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("position 与 offset：top 变体类 + 偏移写入对应边内联样式", () => {
    const { unmount } = render(Toast, { props: { open: true, position: "top", offset: 24, content: "顶部" } });
    const el = screen.getByRole("status");
    expect(el).toHaveClass("ax-toast--top");
    expect(el.style.top).toBe("24px");
    unmount();
    // bottom 偏移写入 bottom；center 不写偏移
    render(Toast, { props: { open: true, position: "bottom", offset: "16px", content: "底部" } });
    expect(screen.getByRole("status").style.bottom).toBe("16px");
  });

  it("type：渲染对应状态图标（svg 直接带图标类），无 type 时无图标", () => {
    const { unmount } = render(Toast, { props: { open: true, type: "success", content: "成功" } });
    const icon = screen.getByRole("status").querySelector("svg.ax-toast__icon--success");
    expect(icon).not.toBeNull();
    expect(icon!.getAttribute("aria-hidden")).toBe("true");
    unmount();
    // 四种类型图标类名齐备
    for (const [type, cls] of [
      ["danger", "ax-toast__icon--danger"],
      ["warning", "ax-toast__icon--warning"],
      ["info", "ax-toast__icon--info"],
    ] as const) {
      const { unmount: u } = render(Toast, { props: { open: true, type, content: "提示" } });
      expect(screen.getByRole("status").querySelector(`.${cls}`)).toBeInTheDocument();
      u();
    }
    // 无 type：不渲染图标
    render(Toast, { props: { open: true, content: "无类型" } });
    expect(screen.getByRole("status").querySelector(".ax-toast__icon")).toBeNull();
  });

  it("container：portal 进容器且定位类改为 contained", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(Toast, { props: { open: true, content: "画布内提示", container: () => host } });
    const toast = host.querySelector(".ax-toast--contained");
    expect(toast).not.toBeNull();
    expect(toast!.textContent).toContain("画布内提示");
    host.remove();
  });
});
