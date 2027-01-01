import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Popconfirm.test.harness.svelte";

describe("Popconfirm", () => {
  it("点击触发器打开：标题、说明、两按钮齐全", async () => {
    const user = userEvent.setup();
    render(Harness, {
      props: { title: "删除这条批注？", description: "删除后不可恢复。", triggerText: "删除", danger: true },
    });
    await user.click(screen.getByRole("button", { name: "删除" }));
    expect(screen.getByText("删除这条批注？")).toBeInTheDocument();
    expect(screen.getByText("删除后不可恢复。")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认" })).toBeInTheDocument();
  });

  it("默认焦点在取消按钮", () => {
    render(Harness, { props: { title: "确认？", defaultOpen: true } });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "取消" }));
  });

  it("确认 / 取消回调并自动关闭", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(Harness, { props: { title: "确认？", defaultOpen: true, onConfirm, onCancel } });
    await user.click(screen.getByRole("button", { name: "确认" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByText("确认？")).toBeNull();

    await user.click(screen.getByRole("button", { name: "操作" }));
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("打开后再点触发器收起（toggle）", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { title: "确认？" } });
    const trigger = screen.getByRole("button", { name: "操作" });
    await user.click(trigger);
    expect(screen.getByText("确认？")).toBeInTheDocument();
    await user.click(trigger);
    expect(screen.queryByText("确认？")).toBeNull();
    // 关闭后可再次打开
    await user.click(trigger);
    expect(screen.getByText("确认？")).toBeInTheDocument();
  });

  it("danger 确认按钮转 danger 形态", () => {
    render(Harness, { props: { title: "删除？", danger: true, defaultOpen: true } });
    expect(screen.getByRole("button", { name: "确认" }).className).toMatch(/ax-button--danger/);
  });
});
