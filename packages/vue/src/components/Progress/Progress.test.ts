import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Progress from "./Progress.vue";

describe("Progress", () => {
  it("线形：progressbar + 百分比宽度 + 数值列", () => {
    render(Progress, { props: { percent: 40 } });
    const bar = document.querySelector("[role='progressbar']")!;
    expect(bar).toHaveClass("ax-progress--line", "ax-progress--normal");
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuetext", "40%");
    expect(document.querySelector(".ax-progress__fill")).toHaveStyle({ width: "40%" });
    expect(document.querySelector(".ax-progress__value")).toHaveTextContent("40%");
  });

  it("stage 优先于百分比数字", () => {
    render(Progress, { props: { percent: 20, stage: "第 2 步 / 共 5 步" } });
    expect(document.querySelector("[role='progressbar']")).toHaveAttribute("aria-valuetext", "第 2 步 / 共 5 步");
    expect(document.querySelector(".ax-progress__value")).toHaveTextContent("第 2 步 / 共 5 步");
  });

  it("不确定进度：无数值语义、数值列显示「…」", () => {
    render(Progress, { props: { indeterminate: true } });
    const bar = document.querySelector("[role='progressbar']")!;
    expect(bar).toHaveClass("ax-progress--indeterminate");
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(document.querySelector(".ax-progress__fill")).not.toHaveAttribute("style");
    expect(document.querySelector(".ax-progress__value")).toHaveTextContent("…");
  });

  it("showValue=false 隐藏数值列", () => {
    render(Progress, { props: { percent: 50, showValue: false } });
    expect(document.querySelector(".ax-progress__value")).toBeNull();
  });

  it("状态修饰：success / danger", () => {
    render(Progress, { props: { percent: 100, status: "success" } });
    expect(document.querySelector("[role='progressbar']")).toHaveClass("ax-progress--success");
  });

  it("环形：64px 圆环 + 12 点起顺时针 + 中心百分比", () => {
    render(Progress, { props: { type: "circle", percent: 30 } });
    const bar = document.querySelector("[role='progressbar']")!;
    expect(bar).toHaveClass("ax-progress--circle");
    const fill = document.querySelector(".ax-progress__ring-fill")!;
    expect(fill).toHaveAttribute("stroke-dasharray", "30 70");
    expect(fill).toHaveAttribute("transform", "rotate(-90 32 32)");
    expect(fill).toHaveAttribute("pathLength", "100");
    expect(document.querySelector(".ax-progress__ring-text")).toHaveTextContent("30%");
  });
});
