import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Steps from "./Steps.vue";

const items = [
  { key: "1", title: "起稿", description: "炭笔起形" },
  { key: "2", title: "勾勒" },
  { key: "3", title: "设色" },
  { key: "4", title: "题款" },
];

describe("Steps", () => {
  it("ol 结构；状态按 current 推导：之前 finish、当前 process、之后 wait", () => {
    render(Steps, { props: { items, current: 1 } });
    const list = document.querySelector("ol.ax-steps")!;
    expect(list.children).toHaveLength(4);
    expect(list.children[0]).toHaveClass("ax-steps__item--finish");
    expect(list.children[1]).toHaveClass("ax-steps__item--process");
    expect(list.children[1]).toHaveAttribute("aria-current", "step");
    expect(list.children[2]).toHaveClass("ax-steps__item--wait");
    expect(list.children[3].hasAttribute("aria-current")).toBe(false);
  });

  it("显式 status 覆盖推导；error 空心 danger", () => {
    render(Steps, {
      props: { items: [...items.slice(0, 3), { key: "4", title: "题款", status: "error" }], current: 2 },
    });
    expect(document.querySelector(".ax-steps")!.children[3]).toHaveClass("ax-steps__item--error");
  });

  it("> 4 步自动转纵向；direction 显式覆盖", () => {
    const { unmount } = render(Steps, {
      props: { items: [...items, { key: "5", title: "装裱" }] },
    });
    expect(document.querySelector("ol.ax-steps")).toHaveClass("ax-steps--vertical");
    unmount();
    render(Steps, { props: { items: [...items, { key: "5", title: "装裱" }], direction: "horizontal" } });
    expect(document.querySelector("ol.ax-steps")).not.toHaveClass("ax-steps--vertical");
  });

  it("节点序号从 1 起；description 可选", () => {
    render(Steps, { props: { items } });
    const firstNode = document.querySelector(".ax-steps__node")!;
    expect(firstNode).toHaveTextContent("1");
    expect(firstNode).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector(".ax-steps__desc")).toHaveTextContent("炭笔起形");
  });
});
