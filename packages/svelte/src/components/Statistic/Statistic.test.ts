import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Statistic from "./Statistic.svelte";

describe("Statistic", () => {
  it("渲染标题与等宽大数值", () => {
    render(Statistic, { props: { title: "馆藏总数", value: 1268, suffix: "件" } });
    expect(screen.getByText("馆藏总数")).toHaveClass("ax-statistic__title");
    expect(screen.getByText("1268")).toHaveClass("ax-statistic__value");
    expect(screen.getByText("件")).toHaveClass("ax-statistic__suffix");
  });

  it("precision 格式化数值", () => {
    render(Statistic, { props: { value: 3.14159, precision: 2 } });
    expect(screen.getByText("3.14")).toBeInTheDocument();
  });

  it("趋势 up 渲染上升文字与箭头", () => {
    render(Statistic, { props: { value: 98, trend: "up" } });
    const trend = screen.getByText("上升");
    expect(trend).toHaveClass("ax-statistic__trend");
    expect(trend.querySelector("svg")).not.toBeNull();
    expect(screen.queryByText("下降")).toBeNull();
  });

  it("趋势 down 渲染下降文字；可自定义文字", () => {
    render(Statistic, { props: { value: 41, trend: "down" } });
    expect(screen.getAllByText("下降").length).toBeGreaterThan(0);
    render(Statistic, { props: { value: 41, trend: "down", trendText: "环比回落" } });
    expect(screen.getByText("环比回落")).toBeInTheDocument();
  });

  it("趋势必须带文字，箭头只是辅助图形", () => {
    render(Statistic, { props: { value: 50, trend: "up" } });
    const trend = screen.getByText("上升");
    expect(trend.textContent).toContain("上升");
  });

  it("value 可传字符串", () => {
    render(Statistic, { props: { value: "—" } });
    expect(screen.getByText("—")).toHaveClass("ax-statistic__value");
  });
});
