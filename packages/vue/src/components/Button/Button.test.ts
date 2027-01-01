import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button.vue";

describe("Button", () => {
  it("默认是次操作、md 档、type=button", () => {
    render(Button, { slots: { default: "保存" } });
    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toHaveClass("ax-button", "ax-button--secondary", "ax-button--md", "ax-hit-area");
    expect(button).toHaveAttribute("type", "button");
  });

  it.each([
    ["primary", "ax-button--primary"],
    ["ghost", "ax-button--ghost"],
    ["danger", "ax-button--danger"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(Button, { props: { variant }, slots: { default: "操作" } });
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it.each([
    ["sm", "ax-button--sm"],
    ["lg", "ax-button--lg"],
  ] as const)("支持 %s 档", (size, cls) => {
    render(Button, { props: { size }, slots: { default: "操作" } });
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it("虚线与整行修饰", () => {
    render(Button, {
      props: { dashed: true, block: true, type: "submit" },
      slots: { default: "添加" },
    });
    const button = screen.getByRole("button");
    expect(button).toHaveClass("ax-button--dashed", "ax-button--block");
    expect(button).toHaveAttribute("type", "submit");
  });

  it("禁用使用原生 disabled，而不是仅置灰", () => {
    render(Button, { attrs: { disabled: true }, slots: { default: "保存" } });
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("加载：aria-busy、保留原文字占位、不响应点击、向屏幕阅读器播报", async () => {
    const onClick = vi.fn();
    render(Button, {
      attrs: { onClick },
      props: { loading: true, loadingLabel: "正在提交" },
      slots: { default: "提交" },
    });
    const button = screen.getByRole("button", { name: "提交" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveClass("is-loading");
    // 文字节点仍在（CSS 只做透明），因此宽度不变
    expect(button.querySelector(".ax-button__label")).toHaveTextContent("提交");
    expect(screen.getByRole("status")).toHaveTextContent("正在提交");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("图标按钮：有 aria-label 且没有默认插槽时成为方形", () => {
    render(Button, { attrs: { "aria-label": "关闭设置" }, slots: { icon: "<svg />" } });
    const button = screen.getByRole("button", { name: "关闭设置" });
    expect(button).toHaveClass("ax-button--icon-only");
    expect(button.querySelector(".ax-button__icon")).not.toBeNull();
  });

  it("前/后置图标插槽", () => {
    render(Button, {
      slots: { default: "下一页", icon: "<i>l</i>", iconAfter: "<i>r</i>" },
    });
    const button = screen.getByRole("button", { name: "下一页" });
    expect(button.querySelectorAll(".ax-button__icon")).toHaveLength(2);
  });

  it("可访问名称来自文字节点而非加载文案", () => {
    render(Button, { props: { loading: true }, slots: { default: "保存" } });
    expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
  });

  it("点击触发 onClick", async () => {
    const onClick = vi.fn();
    render(Button, { attrs: { onClick }, slots: { default: "确定" } });
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
  });

  it("包装组件场景正常工作", async () => {
    const Host = defineComponent({
      setup() {
        const clicked = ref(false);
        return () =>
          h(
            Button,
            { variant: "primary", onClick: () => (clicked.value = true) },
            { default: () => (clicked.value ? "已点" : "未点") },
          );
      },
    });
    render(Host);
    await userEvent.click(screen.getByRole("button", { name: "未点" }));
    expect(screen.getByRole("button", { name: "已点" })).toBeInTheDocument();
  });
});
