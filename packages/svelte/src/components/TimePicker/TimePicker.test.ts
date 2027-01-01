import { fireEvent, render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TimePicker from "./TimePicker.svelte";

const hourList = () => screen.getByRole("listbox", { name: "时" });
const minuteList = () => screen.getByRole("listbox", { name: "分" });

describe("TimePicker", () => {
  it("手输合法时间回车提交并规范化；非法不提交", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(TimePicker, { props: { onChange } });
    const input = screen.getByRole("combobox");
    await user.type(input, "9:5{Enter}");
    expect(onChange).toHaveBeenCalledWith("09:05", "");
    expect(input).toHaveValue("09:05");
    await user.type(input, "25{Enter}");
    expect(onChange).not.toHaveBeenCalledWith("09:0525", expect.anything());
  });

  it("面板选时 / 选分立即提交完整 HH:mm；aria-expanded 同步", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(TimePicker, { props: { onChange, defaultValue: "08:30" } });
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await user.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.click(within(hourList()).getByRole("option", { name: "09" }));
    expect(onChange).toHaveBeenLastCalledWith("09:30", "08:30");
    await user.click(within(minuteList()).getByRole("option", { name: "45" }));
    expect(onChange).toHaveBeenLastCalledWith("09:45", "09:30");
    expect(input).toHaveValue("09:45");
    // 选中项高亮
    expect(within(minuteList()).getByRole("option", { name: "45" })).toHaveAttribute("aria-selected", "true");
    await user.click(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("Esc 关闭面板；面板内上下键在列内漫游", async () => {
    const user = userEvent.setup();
    render(TimePicker, { props: { defaultValue: "10:20" } });
    const input = screen.getByRole("combobox");
    await user.click(input);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    await user.click(input);
    const selected = within(hourList()).getByRole("option", { name: "10" });
    expect(selected).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(hourList(), { key: "ArrowDown" });
    expect(within(hourList()).getByRole("option", { name: "11" })).toHaveFocus();
    fireEvent.keyDown(hourList(), { key: "ArrowUp" });
    expect(within(hourList()).getByRole("option", { name: "10" })).toHaveFocus();
  });

  it("minuteStep 生成间隔分钟选项", async () => {
    const user = userEvent.setup();
    render(TimePicker, { props: { minuteStep: 15 } });
    await user.click(screen.getByRole("combobox"));
    const minuteCells = within(minuteList()).queryAllByRole("option");
    expect(minuteCells.map((cell) => cell.textContent)).toEqual(["00", "15", "30", "45"]);
    // 时列仍为 24 项
    expect(within(hourList()).queryAllByRole("option")).toHaveLength(24);
  });

  it("disabled 状态不可输入", () => {
    render(TimePicker, { props: { disabled: true } });
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("受控只回调：父级不回写时输入框保持受控值", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(TimePicker, { props: { value: "08:30", onChange } });
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "9:5{Enter}");
    expect(onChange).toHaveBeenCalledWith("09:05", "08:30");
    // 受控语义：props.value 未变 → 输入框拉回受控值
    expect(input).toHaveValue("08:30");
    rerender({ value: "09:05", onChange });
    await Promise.resolve();
    expect(input).toHaveValue("09:05");
  });

  it("受控外部改值：输入框与面板高亮列同步", async () => {
    const user = userEvent.setup();
    const { rerender } = render(TimePicker, { props: { value: "08:30" } });
    const input = screen.getByRole("combobox");
    rerender({ value: "09:15" });
    await Promise.resolve();
    expect(input).toHaveValue("09:15");
    await user.click(input);
    expect(within(hourList()).getByRole("option", { name: "09" })).toHaveAttribute("aria-selected", "true");
    expect(within(minuteList()).getByRole("option", { name: "15" })).toHaveAttribute("aria-selected", "true");
  });
});
