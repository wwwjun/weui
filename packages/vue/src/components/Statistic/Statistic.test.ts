import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Statistic from "./Statistic.vue";

describe("Statistic", () => {
  it("标题 + 数值 + 后缀插槽", () => {
    render(Statistic, {
      props: { value: "1,284" },
      slots: { title: "馆藏总数", suffix: "件" },
    });
    expect(document.querySelector(".ax-statistic__title")).toHaveTextContent("馆藏总数");
    expect(document.querySelector(".ax-statistic__value")).toHaveTextContent("1,284");
    expect(document.querySelector(".ax-statistic__suffix")).toHaveTextContent("件");
  });

  it("number 值按 precision 格式化", () => {
    render(Statistic, { props: { value: 98.6, precision: 1 } });
    expect(document.querySelector(".ax-statistic__value")).toHaveTextContent("98.6");
  });

  it("趋势必须带「上升 / 下降」文字，不只靠箭头", () => {
    render(Statistic, { props: { value: 12, trend: "up" } });
    const trend = document.querySelector(".ax-statistic__trend")!;
    expect(trend).toHaveTextContent("上升");
    expect(trend.querySelector("svg")).not.toBeNull();
  });

  it("下降趋势；trendText 可自定义", () => {
    render(Statistic, { props: { value: 3, trend: "down", trendText: "环比下降" } });
    expect(document.querySelector(".ax-statistic__trend")).toHaveTextContent("环比下降");
  });

  it("无 title 插槽时不渲染标题行", () => {
    render(Statistic, { props: { value: 1 } });
    expect(document.querySelector(".ax-statistic__title")).toBeNull();
  });
});
