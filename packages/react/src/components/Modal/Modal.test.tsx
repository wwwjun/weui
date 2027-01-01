import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Modal } from "./Modal";

function Demo(props: { onOk?: () => void; onCancel?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        打开
      </button>
      <Modal
        open={open}
        title="移出画匣"
        onCancel={() => {
          props.onCancel?.();
          setOpen(false);
        }}
        confirm={props.onOk !== undefined}
        danger={props.onOk !== undefined}
        onOk={props.onOk}
      >
        确认移出后再装回需要重新命名。
      </Modal>
    </div>
  );
}

describe("Modal", () => {
  it("open 渲染 dialog + 遮罩；关闭后卸载", async () => {
    const { rerender } = render(<Modal open title="题跋"><p>内容</p></Modal>);
    expect(screen.getByRole("dialog", { name: "题跋" })).toBeInTheDocument();
    expect(document.querySelector(".ax-modal__scrim")).not.toBeNull();
    rerender(<Modal open={false} title="题跋"><p>内容</p></Modal>);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("确认形态：圆形「？」徽章 + 确认/取消；danger 转danger 边", async () => {
    render(
      <Modal open confirm danger title="删除画卷？" onOk={vi.fn()} onCancel={vi.fn()}>
        删除后不可恢复。
      </Modal>,
    );
    expect(screen.getByText("？")).toHaveClass("ax-modal__badge", "ax-modal__badge--danger");
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    const ok = screen.getByRole("button", { name: "确认" });
    expect(ok.className).toMatch(/ax-button--danger/);
  });

  it("确认回调与取消回调", async () => {
    const onOk = vi.fn();
    const onCancel = vi.fn();
    render(
      <Modal open confirm title="移出画匣？" onOk={onOk} onCancel={onCancel}>
        内容
      </Modal>,
    );
    await userEvent.click(screen.getByRole("button", { name: "确认" }));
    expect(onOk).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("Esc 走取消并关闭；焦点回原位", async () => {
    const onCancel = vi.fn();
    render(<Demo onCancel={onCancel} onOk={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // 焦点移入面板（首个可聚焦元素或面板本身），不停留在背景页面
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    // 焦点回原位
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "打开" }));
  });

  it("焦点陷阱：Tab 在面板内首尾循环；焦点移到背景被拉回，不逃出面板", async () => {
    render(
      <Modal open title="陷阱" footer={
        <>
          <button type="button">甲</button>
          <button type="button">乙</button>
        </>
      }>
        内容
      </Modal>,
    );
    const dialog = screen.getByRole("dialog");
    // 打开后焦点已移入面板
    expect(dialog.contains(document.activeElement)).toBe(true);
    // 焦点移到背景元素：focusin 拉回面板内
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    expect(dialog.contains(document.activeElement)).toBe(true);
    // Shift+Tab 从面板首个可聚焦元素循环回最后一个
    const buttons = [...dialog.querySelectorAll("button")];
    buttons[0]!.focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(buttons[buttons.length - 1]);
    // Tab 从最后一个循环回第一个
    await userEvent.tab();
    expect(document.activeElement).toBe(buttons[0]);
    outside.remove();
  });

  it("遮罩点击关闭", async () => {
    const onCancel = vi.fn();
    render(<Demo onCancel={onCancel} onOk={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    await userEvent.click(document.querySelector(".ax-modal__scrim")!);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("非确认形态支持 footer 插槽", () => {
    render(<Modal open title="题跋" footer={<button type="button">保存</button>}>内容</Modal>);
    expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
  });
  it("container：遮罩与面板渲染进容器且带 contained 类；不锁 body 滚动", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(
      <Modal open title="题跋" container={() => host}>
        <p>内容</p>
      </Modal>,
    );
    const scrim = host.querySelector(".ax-modal__scrim--contained");
    const dialog = host.querySelector('[role="dialog"]');
    expect(scrim).not.toBeNull();
    expect(dialog).not.toBeNull();
    // body 没有被加滚动锁样式
    expect(document.body.style.overflow).toBe("");
    host.remove();
  });
});
