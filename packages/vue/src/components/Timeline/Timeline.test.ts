import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Timeline from "./Timeline.vue";

const items = [
  { key: "1", title: "入藏", description: "1997 年", time: "1997-04-01", status: "finish" as const },
  { key: "2", title: "修复", description: "绢本加固", status: "process" as const },
  { key: "3", title: "展出" },
];

describe("Timeline", () => {
  it("ul/li 结构 + aria-label；三态修饰类区分不只靠颜色", () => {
    render(Timeline, { props: { items } });
    const list = document.querySelector("ul.ax-timeline")!;
    expect(list).toHaveAttribute("aria-label", "时间线");
    expect(list.children).toHaveLength(3);
    expect(list.children[0]).toHaveClass("ax-timeline__item--finish");
    expect(list.children[1]).toHaveClass("ax-timeline__item--process");
    expect(list.children[2].className).not.toContain("ax-timeline__item--");
  });

  it("描述与时间戳（12px 等宽）", () => {
    render(Timeline, { props: { items } });
    expect(document.querySelector(".ax-timeline__desc")).toHaveTextContent("1997 年");
    expect(document.querySelector(".ax-timeline__time")).toHaveTextContent("1997-04-01");
  });

  it("节点 aria-hidden；缺省状态不挂修饰类", () => {
    render(Timeline, { props: { items } });
    expect(document.querySelector(".ax-timeline__node")).toHaveAttribute("aria-hidden", "true");
  });
});
