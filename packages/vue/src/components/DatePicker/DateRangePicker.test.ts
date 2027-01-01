import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import DateRangePicker from "./DateRangePicker.vue";
import Calendar from "../Calendar/Calendar.vue";

const openPanel = async () => {
  await userEvent.click(screen.getByLabelText("日期范围"));
  expect(screen.getByLabelText("日期范围")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getAllByRole("grid").length).toBe(2);
};

describe("DateRangePicker", () => {
  it("defaultValue 单输入框回显 start ~ end；点击打开双月历面板", async () => {
    render(DateRangePicker, { props: { defaultValue: ["2026-01-05", "2026-01-18"] } });
    const input = screen.getByLabelText("日期范围");
    expect(input).toHaveValue("2026-01-05 ~ 2026-01-18");
    await openPanel();
  });

  it("两次点击选区间：第一击后输入框显示起点提示，第二击确认并关闭", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, {
      props: { defaultValue: ["2026-03-01", "2026-03-31"] },
      attrs: { onChange },
    });
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    // 选终点中：输入框显示起点 + 分隔符
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-03-10 ~ ");
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-20']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-03-10", "2026-03-20"]);
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-03-10 ~ 2026-03-20");
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("aria-expanded", "false");
  });

  it("选终点期间悬停预览区间高亮", async () => {
    render(DateRangePicker, { props: { defaultValue: ["2026-03-01", "2026-03-31"] } });
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    await fireEvent.mouseEnter(document.querySelector<HTMLElement>("[data-date='2026-03-20']")!);
    expect(document.querySelectorAll(".ax-calendar__day--in-range").length).toBeGreaterThan(0);
    await fireEvent.mouseEnter(document.querySelector<HTMLElement>("[data-date='2026-03-05']")!);
    // 预览早于起点时反向高亮，不报错
    expect(document.querySelectorAll(".ax-calendar__day--in-range").length).toBeGreaterThan(0);
  });

  it("第二击早于起点：自动交换为合法区间并关闭", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, {
      props: { defaultValue: ["2026-03-01", "2026-03-31"] },
      attrs: { onChange },
    });
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    // 点击起点之前的日期：3-05 成为起点，3-10 成为终点
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-05']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-03-05", "2026-03-10"]);
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-03-05 ~ 2026-03-10");
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("aria-expanded", "false");
    // 同日两击也是合法单日区间
    onChange.mockClear();
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-15']")!);
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-15']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-03-15", "2026-03-15"]);
  });

  it("手输两个日期 Enter 提交", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, { attrs: { onChange } });
    await userEvent.type(screen.getByLabelText("日期范围"), "2026-02-01 ~ 2026-02-10{Enter}");
    expect(onChange).toHaveBeenCalledWith(["2026-02-01", "2026-02-10"]);
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-02-01 ~ 2026-02-10");
  });

  it("手输起点晚于终点：不提交", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, { attrs: { onChange } });
    await userEvent.type(screen.getByLabelText("日期范围"), "2026-03-10 ~ 2026-02-01{Enter}");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("手输只有一个日期 Enter：不提交", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, { attrs: { onChange } });
    await userEvent.type(screen.getByLabelText("日期范围"), "2026-02-01{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    // 无效文本同样不提交
    onChange.mockClear();
    await userEvent.type(screen.getByLabelText("日期范围"), "abc{Enter}");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Escape 关闭面板；外点关闭并重置未完成的草稿", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, {
      props: { defaultValue: ["2026-03-01", "2026-03-31"] },
      attrs: { onChange },
    });
    const input = screen.getByLabelText("日期范围");
    await userEvent.click(input);
    await fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    // 重新打开，选起点后外点关闭 → 草稿重置，回显已确认值
    await userEvent.click(input);
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    expect(input).toHaveValue("2026-03-10 ~ ");
    await userEvent.click(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveValue("2026-03-01 ~ 2026-03-31");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("allowClear 悬停清空回调 null", async () => {
    const onChange = vi.fn();
    const { container } = render(DateRangePicker, {
      props: { allowClear: true, defaultValue: ["2026-01-01", "2026-01-08"] },
      attrs: { onChange },
    });
    const root = container.querySelector(".ax-daterange")!;
    expect(root.querySelector(".ax-daterange__clear")).not.toBeNull();
    await fireEvent.mouseDown(root.querySelector(".ax-daterange__clear")!);
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByLabelText("日期范围")).toHaveValue("");
    // 无值时回落为日历图标
    expect(root.querySelector(".ax-daterange__clear")).toBeNull();
  });

  it("disabledDate 禁用日不可选", async () => {
    const onChange = vi.fn();
    render(DateRangePicker, {
      props: { defaultValue: ["2026-06-01", "2026-06-30"], disabledDate: (d: Date) => d.getDate() === 12 },
      attrs: { onChange },
    });
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-06-12']")!);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-06-01 ~ 2026-06-30");
  });

  it("disabled 时输入框禁用、面板不打开", async () => {
    render(DateRangePicker, { props: { disabled: true, defaultValue: ["2026-01-01", "2026-01-08"] } });
    const input = screen.getByLabelText("日期范围");
    expect(input).toBeDisabled();
    await userEvent.click(input);
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("placeholder：字符串 / 数组拼接 / 默认值", () => {
    render(DateRangePicker);
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("placeholder", "开始日期 ~ 结束日期");
  });

  it("placeholder 字符串透传", () => {
    render(DateRangePicker, { props: { placeholder: "请选择区间" } });
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("placeholder", "请选择区间");
  });

  it("placeholder 数组以分隔符拼接", () => {
    render(DateRangePicker, { props: { placeholder: ["入住", "离店"] } });
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("placeholder", "入住 ~ 离店");
  });

  it("自定义 separator 出现在占位与回显文本中", () => {
    render(DateRangePicker, { props: { placeholder: ["入住", "离店"], separator: "→" } });
    expect(screen.getByLabelText("日期范围")).toHaveAttribute("placeholder", "入住 → 离店");
  });

  it("自定义 separator 出现在回显文本中", () => {
    render(DateRangePicker, { props: { defaultValue: ["2026-01-05", "2026-01-18"], separator: "至" } });
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-01-05 至 2026-01-18");
  });

  it("受控 value：外部落值即时回显；面板选择仍可回调且不被内部状态覆盖", async () => {
    const onChange = vi.fn();
    const Host = defineComponent({
      setup() {
        const value = ref<[string, string] | undefined>(undefined);
        const set1 = () => {
          value.value = ["2026-04-01", "2026-04-10"];
        };
        const set2 = () => {
          value.value = ["2026-05-01", "2026-05-10"];
        };
        return () => [
          h("button", { onClick: set1 }, "v1"),
          h("button", { onClick: set2 }, "v2"),
          h(DateRangePicker, { value: value.value, onChange }),
        ];
      },
    });
    render(Host);
    await fireEvent.click(screen.getByText("v1"));
    await nextTick();
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-04-01 ~ 2026-04-10");
    await fireEvent.click(screen.getByText("v2"));
    await nextTick();
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-05-01 ~ 2026-05-10");
    // 面板选择仍可回调
    await openPanel();
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-05-02']")!);
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-05-08']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-05-02", "2026-05-08"]);
    // 受控值不被内部状态覆盖
    expect(screen.getByLabelText("日期范围")).toHaveValue("2026-05-01 ~ 2026-05-10");
  });
});

describe("Calendar 扩展（RangePicker 支撑）", () => {
  it("受控 view + nav=next 仅渲染下月按钮；viewChange 同步", async () => {
    const onViewChange = vi.fn();
    render(Calendar, {
      props: { view: { year: 2026, month: 0 }, nav: "next" },
      attrs: { onViewChange },
    });
    expect(screen.queryByLabelText("上一个月")).toBeNull();
    expect(screen.getByText("2026 年 1 月")).not.toBeNull();
    await userEvent.click(screen.getByLabelText("下一个月"));
    expect(onViewChange).toHaveBeenCalledWith({ year: 2026, month: 1 });
  });

  it("range 高亮端点与中段", () => {
    const { container } = render(Calendar, {
      props: { range: ["2026-01-10", "2026-01-14"], defaultView: { year: 2026, month: 0 } },
    });
    expect(container.querySelector("[data-date='2026-01-10']")).toHaveClass("ax-calendar__day--selected");
    expect(container.querySelector("[data-date='2026-01-12']")).toHaveClass("ax-calendar__day--in-range");
    expect(container.querySelector("[data-date='2026-01-14']")).toHaveClass("ax-calendar__day--selected");
    expect(container.querySelector("[data-date='2026-01-20']")).not.toHaveClass("ax-calendar__day--in-range");
  });

  it("onDayHover 悬停回调与移出置空", async () => {
    const onDayHover = vi.fn();
    render(Calendar, {
      props: { defaultView: { year: 2026, month: 0 } },
      attrs: { onDayHover },
    });
    await fireEvent.mouseEnter(document.querySelector<HTMLElement>("[data-date='2026-01-08']")!);
    expect(onDayHover).toHaveBeenLastCalledWith("2026-01-08");
    await fireEvent.mouseLeave(document.querySelector(".ax-calendar")!);
    expect(onDayHover).toHaveBeenLastCalledWith(null);
  });
});
