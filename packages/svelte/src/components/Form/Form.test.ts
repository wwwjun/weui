import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FormHarness from "./Form.test.harness.svelte";

describe("Form", () => {
  it("默认渲染必填图例；legend=false 关闭；twoColumns 切换排布类", () => {
    const first = render(FormHarness, { props: {} });
    expect(screen.getByText("＊ 为必填项")).toBeInTheDocument();
    expect(first.container.querySelector("form")).not.toHaveClass("ax-form--two-columns");
    first.unmount();
    const second = render(FormHarness, { props: { legend: false, twoColumns: true } });
    expect(screen.queryByText("＊ 为必填项")).toBeNull();
    expect(second.container.querySelector("form")).toHaveClass("ax-form--two-columns");
  });

  it("校验通过 → validate/onSubmit 以表单值回触", async () => {
    const user = userEvent.setup();
    const validate = vi.fn(() => ({}));
    const onSubmit = vi.fn();
    render(FormHarness, { props: { validate, onSubmit } });
    await user.type(screen.getByLabelText("题名"), "山水画");
    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(validate).toHaveBeenCalledWith({ title: "山水画" });
    expect(onSubmit).toHaveBeenCalledWith({ title: "山水画" });
  });

  it("校验未通过 → onInvalidSubmit 回触、不提交，滚动并聚焦首个错误控件", async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const onSubmit = vi.fn();
    const onInvalidSubmit = vi.fn();
    render(FormHarness, {
      props: {
        validate: () => ({ title: "请填写题名" }),
        onSubmit,
        onInvalidSubmit,
        titleError: "请填写题名",
      },
    });
    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(onInvalidSubmit).toHaveBeenCalledWith({ title: "请填写题名" });
    expect(onSubmit).not.toHaveBeenCalled();
    const input = screen.getByLabelText("题名");
    expect(scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
  });

  it("FormGroup 渲染分组标题", () => {
    render(FormHarness, { props: { groupTitle: "画材" } });
    expect(screen.getByText("画材")).toBeInTheDocument();
  });
});
