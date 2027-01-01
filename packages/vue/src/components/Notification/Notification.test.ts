import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import Notification from "./Notification.vue";

describe("Notification", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.getElementById("ax-notification-stack")?.remove();
  });

  it("右上堆叠容器：渲染进共享 host，多条堆叠", () => {
    render(Notification, { props: { defaultOpen: true }, slots: { title: () => "通知一" } });
    render(Notification, { props: { defaultOpen: true }, slots: { title: () => "通知二" } });
    const host = document.getElementById("ax-notification-stack");
    expect(host).not.toBeNull();
    expect(screen.getByText("通知一")).toBeInTheDocument();
    expect(screen.getByText("通知二")).toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(2);
    expect(host!.childElementCount).toBe(2);
  });

  it("自动消失：默认 8000ms 关闭并触发 onClose；duration=0 不自动关闭", async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { unmount } = render(Notification, {
      props: { defaultOpen: true, onClose },
      slots: { title: () => "到点通知" },
    });
    await nextTick();
    expect(screen.getByRole("status")).toBeInTheDocument();
    vi.advanceTimersByTime(7999);
    expect(screen.getByRole("status")).toBeInTheDocument();
    vi.advanceTimersByTime(1);
    await nextTick();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
    unmount();

    // duration=0 不自动关闭
    const onClose2 = vi.fn();
    render(Notification, { props: { defaultOpen: true, duration: 0, onClose: onClose2 }, slots: { title: () => "常驻通知" } });
    await nextTick();
    vi.advanceTimersByTime(60_000);
    await nextTick();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(onClose2).not.toHaveBeenCalled();
  });

  it("手动关闭：点击关闭按钮触发 close 并移除 DOM", async () => {
    const onClose = vi.fn();
    render(Notification, { props: { defaultOpen: true, onClose }, slots: { title: () => "手动通知" } });
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("受控只通知：父级不回写时通知保持显示", async () => {
    const emittedLog: boolean[] = [];
    const Controlled = {
      props: { open: { type: Boolean, default: true } },
      emits: ["update:open"],
      setup(props: { open: boolean }) {
        return () =>
          h(Notification, {
            open: props.open,
            "onUpdate:open": (v: boolean | undefined) => emittedLog.push(v ?? false),
          }, { title: () => "受控通知" });
      },
      components: { Notification },
    };
    render(Controlled as any);
    expect(screen.getByRole("status")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(emittedLog).toEqual([false]);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("非受控：defaultOpen 自管，点击关闭即移除", async () => {
    render(Notification, { props: { defaultOpen: true }, slots: { title: () => "非受控通知" } });
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("无障碍：role=status 进入 live region，不抢焦点；状态圆点并入标题行", () => {
    render(Notification, { props: { defaultOpen: true }, slots: { title: () => "无障碍通知" } });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("无障碍通知");
    expect(status).toHaveClass("ax-notification");
    expect(document.activeElement).not.toBe(status);
    expect(status.querySelector(".ax-notification__dot")).toBeInTheDocument();
    // 关闭按钮可键盘到达
    const closeBtn = screen.getByRole("button", { name: "关闭通知" });
    closeBtn.focus();
    expect(closeBtn).toHaveFocus();
  });
});
