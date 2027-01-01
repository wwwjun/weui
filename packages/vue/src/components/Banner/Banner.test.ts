import { render, screen, fireEvent } from "@testing-library/vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, reactive } from "vue";
import Banner from "./Banner.vue";
import type { BannerVariant } from "./Banner.vue";

describe("Banner", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("默认 role=status；urgent 转 alert；四类状态落对应 class", async () => {
    // Vue 无 rerender：Host 内 reactive props + 按钮驱动切换
    const Host = defineComponent({
      setup() {
        const state = reactive({ variant: "info" as BannerVariant, urgent: false });
        const set = (variant: BannerVariant, urgent: boolean) => {
          state.variant = variant;
          state.urgent = urgent;
        };
        return () => [
          h("button", { onClick: () => set("info", false) }, "v-info"),
          h("button", { onClick: () => set("info", true) }, "v-urgent"),
          h("button", { onClick: () => set("danger", false) }, "v-danger"),
          h("button", { onClick: () => set("success", false) }, "v-success"),
          h("button", { onClick: () => set("warning", false) }, "v-warning"),
          h(Banner, { variant: state.variant, urgent: state.urgent }, { default: () => "通知" }),
        ];
      },
    });
    render(Host);
    expect(screen.getByRole("status")).toHaveTextContent("通知");
    expect(document.querySelector(".ax-banner--info")).not.toBeNull();
    await fireEvent.click(screen.getByText("v-urgent"));
    expect(screen.getByRole("alert")).toHaveTextContent("通知");
    await fireEvent.click(screen.getByText("v-danger"));
    expect(document.querySelector(".ax-banner--danger")).not.toBeNull();
    await fireEvent.click(screen.getByText("v-success"));
    expect(document.querySelector(".ax-banner--success")).not.toBeNull();
    await fireEvent.click(screen.getByText("v-warning"));
    expect(document.querySelector(".ax-banner--warning")).not.toBeNull();
  });

  it("closable 关闭后消失并回调；未配 storageKey 不写 localStorage", async () => {
    const onClose = vi.fn();
    render(Banner, {
      props: { closable: true },
      slots: { default: () => "可关闭通知" },
      attrs: { onClose },
    });
    await fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("storageKey 关闭偏好持久化，重挂载不再出现", async () => {
    const onClose = vi.fn();
    const first = render(Banner, {
      props: { closable: true, storageKey: "notice-2026" },
      slots: { default: () => "停机维护公告" },
      attrs: { onClose },
    });
    await fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(localStorage.getItem("ax-banner-notice-2026")).toBe("closed");
    first.unmount();
    render(Banner, {
      props: { closable: true, storageKey: "notice-2026" },
      slots: { default: () => "停机维护公告" },
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("action 插槽渲染操作", () => {
    render(Banner, {
      slots: { default: () => "新版本已发布", action: () => h("button", { type: "button" }, "查看详情") },
    });
    expect(screen.getByRole("button", { name: "查看详情" })).not.toBeNull();
  });
});
