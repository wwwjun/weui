import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Modal from "./Modal.svelte";
import Harness from "./Modal.test.harness.svelte";

describe("Modal", () => {
  it("open 渲染 dialog + 遮罩；关闭后卸载", async () => {
    const { rerender } = render(Modal, { props: { open: true, title: "题跋" } });
    expect(screen.getByRole("dialog", { name: "题跋" })).toBeInTheDocument();
    expect(document.querySelector(".ax-modal__scrim")).not.toBeNull();
    await rerender({ open: false, title: "题跋" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("确认形态：圆形「？」徽章 + 确认/取消；danger 转 danger 边", () => {
    render(Modal, {
      props: { open: true, confirm: true, danger: true, title: "删除画卷？", onOk: vi.fn(), onCancel: vi.fn() },
    });
    expect(screen.getByText("？")).toHaveClass("ax-modal__badge", "ax-modal__badge--danger");
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    const ok = screen.getByRole("button", { name: "确认" });
    expect(ok.className).toMatch(/ax-button--danger/);
  });

  it("确认回调与取消回调", async () => {
    const user = userEvent.setup();
    const onOk = vi.fn();
    const onCancel = vi.fn();
    render(Modal, {
      props: { open: true, confirm: true, title: "移出画匣？", onOk, onCancel },
    });
    await user.click(screen.getByRole("button", { name: "确认" }));
    expect(onOk).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("Esc 走取消并关闭；焦点回原位", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(Harness, { props: { mode: "modal", confirm: true, onOk: vi.fn(), onCancel } });
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // 焦点移入面板（首个可聚焦元素或面板本身），不停留在背景页面
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    // 焦点回原位
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "打开" }));
  });

  it("遮罩点击关闭", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(Harness, { props: { mode: "modal", confirm: true, onOk: vi.fn(), onCancel } });
    await user.click(screen.getByRole("button", { name: "打开" }));
    await user.click(document.querySelector(".ax-modal__scrim")!);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("非确认形态支持 footer 插槽", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { mode: "modal", footerLabel: "保存" } });
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
  });

  it("无 title 时可由 aria-label 提供 dialog 名称；有 title 时优先 title", () => {
    const { rerender } = render(Modal, { props: { open: true, "aria-label": "确认提示" } });
    expect(screen.getByRole("dialog", { name: "确认提示" })).toBeInTheDocument();
    rerender({ open: true, title: "题跋", "aria-label": "确认提示" });
    expect(screen.getByRole("dialog", { name: "题跋" })).toBeInTheDocument();
  });

  it("container：遮罩与面板渲染进容器且带 contained 类；不锁 body 滚动", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(Modal, { props: { open: true, title: "题跋", container: () => host } });
    const scrim = host.querySelector(".ax-modal__scrim--contained");
    const dialog = host.querySelector('[role="dialog"]');
    expect(scrim).not.toBeNull();
    expect(dialog).not.toBeNull();
    // body 没有被加滚动锁样式
    expect(document.body.style.overflow).toBe("");
    host.remove();
  });
});

describe("Modal 焦点陷阱", () => {
  it("焦点陷阱：Tab 在面板内首尾循环；焦点移到背景被拉回，不逃出面板", async () => {
    const user = userEvent.setup();
    render(Harness, {
      props: { mode: "modal", footerLabel: "甲", },
    });
    await user.click(screen.getByRole("button", { name: "打开" }));
    const dialog = screen.getByRole("dialog");
    // 打开后焦点已移入面板
    expect(dialog.contains(document.activeElement)).toBe(true);
    // 焦点移到背景元素：focusin 拉回面板内
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    expect(dialog.contains(document.activeElement)).toBe(true);
    // Tab 循环：从面板末尾 Tab 回面板内（不逃到背景）
    const buttons = [...dialog.querySelectorAll("button")];
    buttons[buttons.length - 1]!.focus();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    outside.remove();
  });
});
