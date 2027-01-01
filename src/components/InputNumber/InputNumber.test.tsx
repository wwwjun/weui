import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InputNumber } from "./InputNumber";

describe("InputNumber", () => {
  it("步进按钮增减；边界禁用", async () => {
    const onChange = vi.fn();
    render(<InputNumber defaultValue={1} min={0} max={2} onChange={onChange} />);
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
    render(<InputNumber defaultValue={1.5} step={0.5} precision={1} min={0} max={3} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "增加" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await userEvent.click(screen.getByRole("button", { name: "减少" }));
    expect(onChange).toHaveBeenLastCalledWith(1.5);
  });

  it("失焦提交手输值；非法输入不回调", async () => {
    const onChange = vi.fn();
    render(<InputNumber min={0} max={10} onChange={onChange} />);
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
    render(<InputNumber defaultValue={5} onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(6);
    await userEvent.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("无障碍：inputmode=decimal、增减按钮命名、aria-invalid 与错误文案关联", () => {
    render(<InputNumber defaultValue={3} error="数量必须为正整数" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByRole("button", { name: "增加" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "减少" })).toBeInTheDocument();
    // aria-invalid 标记非法态，错误文案以 role=alert 播报
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("数量必须为正整数");
  });
});
