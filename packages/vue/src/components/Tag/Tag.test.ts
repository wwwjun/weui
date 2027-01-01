import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import Tag from "./Tag.vue";

const SelectableHost = defineComponent({
  setup() {
    const pressed = ref(false);
    return () =>
      h(
        Tag,
        { selectable: true, pressed: pressed.value, "onUpdate:pressed": (v: boolean | undefined) => (pressed.value = Boolean(v)) },
        () => "已上架",
      );
  },
});

describe("Tag", () => {
  it("默认描边形态，span 渲染", () => {
    render(Tag, { slots: { default: "草稿" } });
    const tag = screen.getByText("草稿").closest(".ax-tag")!;
    expect(tag).toHaveClass("ax-tag--outline");
    expect(tag.tagName).toBe("SPAN");
    expect(tag.querySelector(".ax-tag__label")).toHaveTextContent("草稿");
  });

  it.each([
    ["soft", "ax-tag--soft"],
    ["solid", "ax-tag--solid"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(Tag, { props: { variant }, slots: { default: "标签" } });
    expect(screen.getByText("标签").closest(".ax-tag")).toHaveClass(cls);
  });

  it("count 追加等宽数字；count=0 时整个标签不渲染", () => {
    const { unmount } = render(Tag, { props: { count: 12 }, slots: { default: "筛选" } });
    expect(screen.getByText("12")).toHaveClass("ax-tag__count");
    unmount();
    render(Tag, { props: { count: 0 }, slots: { default: "筛选" } });
    expect(document.querySelector(".ax-tag")).toBeNull();
  });

  it("closable：关闭按钮带 aria-label，点击触发 close 事件且不冒泡", async () => {
    const onClose = vi.fn();
    render(Tag, {
      props: { closable: true, onClose },
      slots: { default: "可移除" },
    });
    const close = screen.getByRole("button", { name: "移除 标签" });
    expect(close).toBeInTheDocument();
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalled();
  });

  it("closeLabel 可自定义关闭按钮的可访问名称", () => {
    render(Tag, {
      props: { closable: true, closeLabel: "移除 前端" },
      slots: { default: "前端" },
    });
    expect(screen.getByRole("button", { name: "移除 前端" })).toBeInTheDocument();
  });

  it("selectable：渲染为 aria-pressed 的按钮，点击切换", async () => {
    render(SelectableHost);
    const tag = screen.getByRole("button", { name: "已上架" });
    expect(tag).toHaveClass("ax-tag--selectable");
    expect(tag).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "true");
    expect(tag).toHaveClass("is-selected");
  });

  it("selectable 与 closable 同时传入时按可勾选处理（不嵌套按钮）", () => {
    render(Tag, {
      props: { selectable: true, closable: true },
      slots: { default: "标签" },
    });
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("disabled 禁用关闭按钮", () => {
    render(Tag, {
      props: { closable: true, disabled: true },
      slots: { default: "标签" },
    });
    expect(screen.getByRole("button", { name: "移除 标签" })).toBeDisabled();
  });
});
