import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Textarea from "./Textarea.vue";

describe("Textarea", () => {
  it("默认 3 行，最小行数由 rows 属性控制", () => {
    render(Textarea, { attrs: { "aria-label": "简介" } });
    const area = screen.getByRole("textbox");
    expect(area).toHaveClass("ax-textarea");
    expect(area).toHaveAttribute("rows", "3");
  });

  it("label 插槽与输入框关联；无 label 时只渲染控件本身", () => {
    render(Textarea, { slots: { label: "简介" } });
    expect(screen.getByLabelText("简介")).toBeInTheDocument();
    expect(document.querySelector(".ax-field")).not.toBeNull();
  });

  it("v-model 受控输入", async () => {
    render(Textarea, { props: { modelValue: "初稿", "onUpdate:modelValue": () => {} }, attrs: { "aria-label": "文本" } });
    const area = screen.getByRole("textbox");
    await userEvent.type(area, "!");
    expect(area).toHaveValue("初稿!");
  });

  it("showCount：显示计数，超限转 danger 且不做原生截断", async () => {
    render(Textarea, {
      props: { showCount: true, maxLength: 2 },
      slots: { label: "留言" },
    });
    const area = screen.getByLabelText("留言");
    await userEvent.type(area, "abc");
    expect(area).toHaveValue("abc");
    const count = screen.getByText("3 / 2");
    expect(count).toHaveClass("is-over");
    expect(area).toHaveAttribute("aria-invalid", "true");
    expect(area.getAttribute("aria-describedby")).toContain(count.id);
  });

  it("error 插槽：aria-invalid + aria-describedby 指向文案", () => {
    render(Textarea, { slots: { label: "备注", error: "内容过长" } });
    const area = screen.getByLabelText("备注");
    const message = screen.getByText("内容过长");
    expect(message).toHaveClass("ax-field__message--error");
    expect(area).toHaveAttribute("aria-invalid", "true");
    expect(area.getAttribute("aria-describedby")).toContain(message.id);
  });

  it("helperText 插槽：非错误态文案不触发 aria-invalid", () => {
    render(Textarea, { slots: { label: "备注", helperText: "选填" } });
    const area = screen.getByLabelText("备注");
    const helper = screen.getByText("选填");
    expect(area).not.toHaveAttribute("aria-invalid");
    expect(area.getAttribute("aria-describedby")).toContain(helper.id);
  });
});
