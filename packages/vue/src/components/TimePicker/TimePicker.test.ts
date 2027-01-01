import { render, screen, fireEvent, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import TimePicker from "./TimePicker.vue";

const hourList = () => screen.getByRole("listbox", { name: "时" });
const minuteList = () => screen.getByRole("listbox", { name: "分" });

describe("TimePicker", () => {
  it("手输合法时间回车提交并规范化；非法不提交", async () => {
    const onChange = vi.fn();
    render(TimePicker, { attrs: { onChange } });
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "9:5{Enter}");
    expect(onChange).toHaveBeenCalledWith("09:05", "");
    expect(input).toHaveValue("09:05");
    await userEvent.type(input, "25{Enter}");
    expect(onChange).not.toHaveBeenCalledWith("09:0525", expect.anything());
  });

  it("面板选时 / 选分立即提交完整 HH:mm；aria-expanded 同步", async () => {
    const onChange = vi.fn();
    render(TimePicker, { props: { defaultValue: "08:30" }, attrs: { onChange } });
    const input = screen.getByRole("combobox");
    await userEvent.click(input);
    const hourOptions = hourList().querySelectorAll("[role='option']");
    const hour09 = Array.from(hourOptions).find((o) => o.textContent === "09")!;
    await userEvent.click(hour09);
    expect(onChange).toHaveBeenLastCalledWith("09:30", "08:30");
    const minuteOptions = minuteList().querySelectorAll("[role='option']");
    const minute45 = Array.from(minuteOptions).find((o) => o.textContent === "45")!;
    await userEvent.click(minute45);
    expect(onChange).toHaveBeenLastCalledWith("09:45", "09:30");
    expect(input).toHaveValue("09:45");
    // 选中项高亮
    expect(minute45).toHaveAttribute("aria-selected", "true");
    await userEvent.click(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("Esc 关闭面板；面板内上下键在列内漫游", async () => {
    render(TimePicker, { props: { defaultValue: "10:20" } });
    const input = screen.getByRole("combobox");
    await userEvent.click(input);
    await fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    const selected = Array.from(hourList().querySelectorAll("[role='option']")).find(
      (o) => o.textContent === "10",
    )!;
    expect(selected).toHaveAttribute("tabindex", "0");
    await fireEvent.keyDown(hourList(), { key: "ArrowDown" });
    expect(
      Array.from(hourList().querySelectorAll("[role='option']")).find((o) => o.textContent === "11")!,
    ).toHaveFocus();
    await fireEvent.keyDown(hourList(), { key: "ArrowUp" });
    expect(selected).toHaveFocus();
  });

  it("minuteStep 生成间隔分钟选项", async () => {
    render(TimePicker, { props: { minuteStep: 15 } });
    await userEvent.click(screen.getByRole("combobox"));
    const minuteCells = minuteList().querySelectorAll("[role='option']");
    expect(Array.from(minuteCells).map((cell) => cell.textContent)).toEqual(["00", "15", "30", "45"]);
    // 时列仍为 24 项
    expect(hourList().querySelectorAll("[role='option']")).toHaveLength(24);
  });

  it("disabled 状态不可输入", () => {
    render(TimePicker, { props: { disabled: true } });
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("受控只回调：父级不回写时输入框保持受控值", async () => {
    const updateLog: string[] = [];
    const Controlled = defineComponent({
      setup() {
        return () =>
          h(TimePicker, {
            value: "08:30",
            "onUpdate:value": (v: string | undefined) => updateLog.push(v ?? ""),
            onChange: () => {},
          });
      },
    });
    render(Controlled);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, "9:5{Enter}");
    await nextTick();
    // 受控语义：提交被父级未采纳 → 输入框拉回受控值
    expect(input.value).toBe("08:30");
    expect(updateLog).toContain("09:05");
  });

  it("受控外部改值：输入框与面板高亮列同步", async () => {
    const { rerender } = render(TimePicker, { props: { value: "08:30" } });
    const input = screen.getByRole("combobox") as HTMLInputElement;
    rerender({ value: "09:15" });
    await nextTick();
    expect(input.value).toBe("09:15");
    await userEvent.click(input);
    expect(within(hourList()).getByRole("option", { name: "09" })).toHaveAttribute("aria-selected", "true");
    expect(within(minuteList()).getByRole("option", { name: "15" })).toHaveAttribute("aria-selected", "true");
  });
});
