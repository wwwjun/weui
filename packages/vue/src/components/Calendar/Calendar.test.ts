import { render, screen, fireEvent } from "@testing-library/vue";
import { nextTick } from "vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Calendar from "./Calendar.vue";
import { formatDate, parseDate } from "../_date";

describe("Calendar", () => {
  it("渲染 7 列周头与 6 行日格；标题含年月", () => {
    render(Calendar, { props: { defaultValue: "2026-01-15" } });
    expect(screen.getByText("2026 年 1 月")).toBeInTheDocument();
    expect(document.querySelectorAll("[role='columnheader']").length).toBe(7);
    expect(document.querySelectorAll("[role='gridcell']").length).toBe(42);
  });

  it("今天描边（aria-current）、选中 action 填充（aria-selected）", () => {
    const today = new Date();
    render(Calendar, { props: {} });
    const todayCell = screen.getByRole("gridcell", { current: "date" });
    expect(todayCell).toHaveClass("ax-calendar__day--today");
    expect(todayCell).toHaveTextContent(String(today.getDate()));
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull();

    const { unmount } = render(Calendar, { props: { defaultValue: "2026-03-08" } });
    expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent("8");
    unmount();
  });

  it("事件点日期带 event 类；disabled 日可读不可选", async () => {
    const onChange = vi.fn();
    render(Calendar, {
      props: {
        defaultValue: "2026-05-10",
        events: ["2026-05-16"],
        disabledDate: (d: Date) => d.getDate() === 20,
        onChange,
      },
    });
    expect(screen.getByRole("gridcell", { name: "16" })).toHaveClass("ax-calendar__day--event");
    const disabledCell = screen.getByRole("gridcell", { name: "20" });
    expect(disabledCell).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabledCell);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("方向键移动并选中；翻月跟随", async () => {
    const onChange = vi.fn();
    render(Calendar, { props: { defaultValue: "2026-02-01", onChange } });
    await nextTick();
    const grid = document.querySelector("[role='grid']")!;
    fireEvent.keyDown(grid.querySelector("[tabindex='0']")!, { key: "ArrowRight" });
    await nextTick();
    expect(onChange).toHaveBeenLastCalledWith("2026-02-02");
    fireEvent.keyDown(document.querySelector("[tabindex='0']")!, { key: "ArrowLeft" });
    await nextTick();
    expect(onChange).toHaveBeenLastCalledWith("2026-02-01");
    // PageDown 翻月
    fireEvent.keyDown(document.querySelector("[tabindex='0']")!, { key: "PageDown" });
    await nextTick();
    expect(screen.getByText("2026 年 3 月")).toBeInTheDocument();
  });

  it("上下月导航按钮切换视图", async () => {
    render(Calendar, { props: { defaultValue: "2026-07-01" } });
    await userEvent.click(screen.getByRole("button", { name: "下一个月" }));
    expect(screen.getByText("2026 年 8 月")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "上一个月" }));
    expect(screen.getByText("2026 年 7 月")).toBeInTheDocument();
  });

  it("Home / End：本月首日与末日（跨 2 月 28 天）", async () => {
    const onChange = vi.fn();
    render(Calendar, { props: { defaultValue: "2026-02-10", onChange } });
    await nextTick();
    const grid = document.querySelector("[role='grid']")!;
    fireEvent.keyDown(grid.querySelector("[tabindex='0']")!, { key: "Home" });
    await nextTick();
    expect(onChange).toHaveBeenLastCalledWith("2026-02-01");
    fireEvent.keyDown(document.querySelector("[tabindex='0']")!, { key: "End" });
    await nextTick();
    expect(onChange).toHaveBeenLastCalledWith("2026-02-28");
  });
});

describe("Calendar 时区", () => {
  it("时区：yyyy-mm-dd 用本地时区构造解析，非 UTC 时区下不偏移一天", () => {
    // 回读校验：parseDate → formatDate 在本地时区下往返一致（实现走 new Date(y, m-1, d)，
    // 不经 toISOString 的 UTC 截断，America/New_York 等西半球时区也不会退一天）
    const iso = "2026-01-15";
    const parsed = parseDate(iso)!;
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(0);
    expect(parsed.getDate()).toBe(15);
    expect(formatDate(parsed)).toBe(iso);
    // 组件级：非 UTC 时区下标题与选中格仍是 1 月 15 日
    render(Calendar, { props: { value: iso } });
    expect(screen.getByText("2026 年 1 月")).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent("15");
  });
});
