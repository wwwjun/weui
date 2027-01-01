import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Drawer from "./Drawer.svelte";
import Harness from "../Modal/Modal.test.harness.svelte";

describe("Drawer", () => {
  it("open 渲染 dialog；默认右侧", () => {
    render(Drawer, { props: { open: true, title: "装裱记录", onClose: vi.fn() } });
    const dialog = screen.getByRole("dialog", { name: "装裱记录" });
    expect(dialog).toHaveAttribute("data-placement", "right");
    expect(document.querySelector(".ax-drawer__scrim")).not.toBeNull();
  });

  it("关闭按钮、Esc、遮罩点击三条路径", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(Drawer, { props: { open: true, title: "装裱记录", onClose } });
    // 1. 关闭按钮
    await user.click(screen.getByRole("button", { name: "关闭" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await rerender({ open: false, title: "装裱记录", onClose });
    // 2. Esc
    await rerender({ open: true, title: "装裱记录", onClose });
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
    await rerender({ open: false, title: "装裱记录", onClose });
    // 3. 遮罩
    await rerender({ open: true, title: "装裱记录", onClose });
    await user.click(document.querySelector(".ax-drawer__scrim")!);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("左滑方向", () => {
    render(Drawer, {
      props: { open: true, placement: "left", onClose: vi.fn(), title: "装裱记录" },
    });
    expect(screen.getByRole("dialog", { name: "装裱记录" })).toHaveAttribute("data-placement", "left");
  });

  it("footer 插槽", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { mode: "drawer", onClose: vi.fn(), footerLabel: "保存" } });
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
  });

  it("焦点锁定：打开后焦点在面板内；Esc 后焦点回原位", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(Harness, { props: { mode: "drawer", onClose } });
    await user.click(screen.getByRole("button", { name: "打开" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "打开" }));
  });

  it("无 title 时可由 aria-label 提供 dialog 名称", () => {
    render(Drawer, { props: { open: true, onClose: vi.fn(), "aria-label": "筛选条件" } });
    expect(screen.getByRole("dialog", { name: "筛选条件" })).toBeInTheDocument();
  });

  it("container：遮罩与抽屉渲染进容器且带 contained 类；不锁 body 滚动", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(Drawer, { props: { open: true, title: "画卷清单", onClose: () => {}, container: () => host } });
    expect(host.querySelector(".ax-drawer__scrim--contained")).not.toBeNull();
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog).toHaveClass("ax-drawer--contained");
    expect(document.body.style.overflow).toBe("");
    host.remove();
  });
});
