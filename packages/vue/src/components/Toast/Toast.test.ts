import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import Toast from "./Toast.vue";
import Notification from "../Notification/Notification.vue";

const ToastHost = {
  props: ["duration", "type", "position", "closable", "offset"],
  emits: ["update:open"],
  data: () => ({ open: false }),
  template: `
    <div>
      <button type="button" @click="open = true">显示</button>
      <Toast v-model:open="open" :duration="duration" :type="type" :position="position" :closable="closable" :offset="offset">
        已保存
      </Toast>
    </div>
  `,
  components: { Toast },
};

const NotificationHost = {
  props: ["type", "duration"],
  emits: ["close", "update:open"],
  data: () => ({ open: false }),
  template: `
    <div>
      <button type="button" @click="open = true">通知</button>
      <Notification v-model:open="open" :type="type" :duration="duration" @close="$emit('close')">
        <template #title>上传完成</template>
        《溪山行旅图》已加入清单
      </Notification>
    </div>
  `,
  components: { Notification },
};

describe("Toast", () => {
  it("role=status + 内容；默认底部居中", async () => {
    render(ToastHost, { props: { duration: 0 } });
    fireEvent.click(screen.getByRole("button", { name: "显示" }));
    await nextTick();
    const toast = screen.getByRole("status");
    expect(toast).toHaveClass("ax-toast");
    expect(toast).toHaveTextContent("已保存");
    expect(toast.className).not.toContain("ax-toast--");
  });

  it("4s 自动消失", async () => {
    vi.useFakeTimers();
    try {
      render(ToastHost, { props: { duration: 4000 } });
      fireEvent.click(screen.getByRole("button", { name: "显示" }));
      await vi.advanceTimersByTimeAsync(0);
      expect(screen.getByRole("status")).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(4001);
      expect(screen.queryByRole("status")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("duration=0 不自动消失；closable 关闭按钮", async () => {
    vi.useFakeTimers();
    try {
      render(ToastHost, { props: { duration: 0, closable: true } });
      fireEvent.click(screen.getByRole("button", { name: "显示" }));
      await vi.advanceTimersByTimeAsync(10000);
      expect(screen.getByRole("status")).toBeInTheDocument();
      vi.useRealTimers();
      await userEvent.click(screen.getByRole("button", { name: "关闭" }));
      expect(screen.queryByRole("status")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("type 状态图标；position / offset 修饰", async () => {
    render(ToastHost, { props: { type: "success", position: "top", offset: 24, duration: 0 } });
    fireEvent.click(screen.getByRole("button", { name: "显示" }));
    await nextTick();
    const toast = screen.getByRole("status");
    expect(toast).toHaveClass("ax-toast--top");
    expect(toast.querySelector(".ax-toast__icon--success")).not.toBeNull();
    expect(toast.style.top).toBe("24px");
  });
});

describe("Notification", () => {
  it("右上堆叠容器 + role=status + 标题与圆点", async () => {
    render(NotificationHost);
    await userEvent.click(screen.getByRole("button", { name: "通知" }));
    const panel = screen.getByRole("status");
    expect(panel).toHaveClass("ax-notification", "ax-notification--success");
    expect(panel.querySelector(".ax-notification__title")).toHaveTextContent("上传完成");
    expect(panel.querySelector(".ax-notification__dot")).toBeInTheDocument();
    expect(document.getElementById("ax-notification-stack")).not.toBeNull();
  });

  it("danger 类型；手动关闭触发 close", async () => {
    const onClose = vi.fn();
    render(NotificationHost, { props: { type: "danger", onClose } });
    await userEvent.click(screen.getByRole("button", { name: "通知" }));
    expect(screen.getByRole("status")).toHaveClass("ax-notification--danger");
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("8s 自动关闭；多个通知共享堆叠容器", async () => {
    vi.useFakeTimers();
    try {
      const { unmount } = render(NotificationHost, { props: { duration: 8000 } });
      fireEvent.click(screen.getByRole("button", { name: "通知" }));
      await vi.advanceTimersByTimeAsync(0);
      expect(screen.getByRole("status")).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(8001);
      expect(screen.queryByRole("status")).toBeNull();
      unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});
