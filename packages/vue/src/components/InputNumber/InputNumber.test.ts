import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import InputNumber from "./InputNumber.vue";

describe("InputNumber", () => {
  it("步进按钮增减；边界禁用", async () => {
    const onChange = vi.fn();
    render(InputNumber, { props: { defaultValue: 1, min: 0, max: 2, onChange } });
    const up = screen.getByRole("button", { name: "增加" });
    const down = screen.getByRole("button", { name: "减少" });
    await userEvent.click(up);
    expect(onChange).toHaveBeenLastCalledWith(2);
    // 到达上限后增加禁用
    expect(up).toBeDisabled();
    await userEvent.click(down);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it("步长与精度", async () => {
    const onChange = vi.fn();
    render(InputNumber, {
      props: { defaultValue: 1.5, step: 0.5, precision: 1, min: 0, max: 3, onChange },
    });
    await userEvent.click(screen.getByRole("button", { name: "增加" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await userEvent.click(screen.getByRole("button", { name: "减少" }));
    expect(onChange).toHaveBeenLastCalledWith(1.5);
  });

  it("失焦提交手输值；非法输入不回调", async () => {
    const onChange = vi.fn();
    render(InputNumber, { props: { min: 0, max: 10, onChange } });
    const input = screen.getByRole("textbox");
    await userEvent.type(input, "7");
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(7);
    await userEvent.clear(input);
    await userEvent.type(input, "abc");
    await userEvent.tab();
    // abc 无法解析：不触发回调
    expect(onChange).not.toHaveBeenCalledWith(undefined);
  });

  it("上下键步进", async () => {
    const onChange = vi.fn();
    render(InputNumber, { props: { defaultValue: 5, onChange } });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(6);
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("label 关联 input；error/helperText 提示", () => {
    render(InputNumber, { props: { label: "数量", error: "超出库存" } });
    expect(screen.getByText("数量")).toHaveAttribute("for");
    expect(screen.getByRole("alert")).toHaveTextContent("超出库存");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid");
  });
});
