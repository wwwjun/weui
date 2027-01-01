import { render, screen, fireEvent } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import FloatButton from "./FloatButton.vue";
import FloatButtonGroup from "./FloatButtonGroup.vue";
import Icon from "../Icon/Icon.vue";

describe("FloatButton", () => {
  it("渲染图标按钮；aria-label 必填；点击回调", async () => {
    const onClick = vi.fn();
    render(FloatButton, {
      props: { ariaLabel: "新建画卷" },
      slots: { default: () => h(Icon, { name: "plus" }) },
      attrs: { onClick },
    });
    const button = screen.getByRole("button", { name: "新建画卷" });
    await fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    // 无 dot
    expect(document.querySelector(".ax-floatbutton__dot")).toBeNull();
  });

  it("dot 徽标渲染且 aria-hidden", () => {
    render(FloatButton, {
      props: { ariaLabel: "消息", dot: true },
      slots: { default: () => h(Icon, { name: "edit" }) },
    });
    const dot = document.querySelector(".ax-floatbutton__dot")!;
    expect(dot).not.toBeNull();
    expect(dot.getAttribute("aria-hidden")).toBe("true");
  });

  it("disabled 不触发点击", async () => {
    const onClick = vi.fn();
    render(FloatButton, {
      props: { ariaLabel: "禁用操作", disabled: true },
      slots: { default: () => h(Icon, { name: "plus" }) },
      attrs: { onClick },
    });
    await fireEvent.click(screen.getByRole("button", { name: "禁用操作" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("组内按钮不再各自 fixed（position: static 生效由 CSS 保证，这里验证结构与堆叠容器）", () => {
    const Host = defineComponent({
      setup() {
        return () =>
          h(FloatButtonGroup, null, {
            default: () => [
              h(FloatButton, { ariaLabel: "主操作" }, { default: () => h(Icon, { name: "plus" }) }),
              h(FloatButton, { ariaLabel: "次操作" }, { default: () => h(Icon, { name: "edit" }) }),
            ],
          });
      },
    });
    render(Host);
    const group = document.querySelector(".ax-floatbutton-group")!;
    expect(group.querySelectorAll(".ax-floatbutton")).toHaveLength(2);
  });
});
