import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Progress from "./Progress.svelte";

describe("Progress 线形", () => {
  it("progressbar 语义与百分比数值", () => {
    render(Progress, { props: { percent: 64 } });
    const bar = screen.getByRole("progressbar", { name: "进度" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64%")).toBeInTheDocument();
  });

  it("百分比夹取 0–100", () => {
    render(Progress, { props: { percent: 150 } });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("stage 优先于百分比数字", () => {
    render(Progress, { props: { percent: 40, stage: "第 2 步 / 共 5 步" } });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "第 2 步 / 共 5 步");
    expect(screen.getByText("第 2 步 / 共 5 步")).toBeInTheDocument();
    expect(screen.queryByText("40%")).toBeNull();
  });

  it("不确定进度显示「…」且无 aria-valuenow", () => {
    render(Progress, { props: { indeterminate: true } });
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveClass("ax-progress--indeterminate");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(screen.getByText("…")).toBeInTheDocument();
  });

  it("状态映射到修饰类", () => {
    render(Progress, { props: { percent: 50, status: "success" } });
    render(Progress, { props: { percent: 50, status: "danger" } });
    expect(document.querySelector(".ax-progress--success")).not.toBeNull();
    expect(document.querySelector(".ax-progress--danger")).not.toBeNull();
  });

  it("showValue=false 不渲染数值列", () => {
    render(Progress, { props: { percent: 50, showValue: false } });
    expect(document.querySelector(".ax-progress__value")).toBeNull();
  });
});

describe("Progress 环形", () => {
  it("渲染环形 SVG 与中心百分比", () => {
    render(Progress, { props: { type: "circle", percent: 72 } });
    const bar = screen.getByRole("progressbar", { name: "进度" });
    expect(bar.querySelector("svg")).not.toBeNull();
    const fill = bar.querySelector(".ax-progress__ring-fill")!;
    expect(fill).toHaveAttribute("stroke-dasharray", "72 28");
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("环形中心可用 stage 替代百分比", () => {
    render(Progress, { props: { type: "circle", percent: 10, stage: "上传中" } });
    expect(screen.getByText("上传中")).toBeInTheDocument();
  });
});
