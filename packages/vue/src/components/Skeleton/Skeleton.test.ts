import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Skeleton from "./Skeleton.vue";

describe("Skeleton", () => {
  it("role=status + 默认播报「加载中」；默认 3 行", () => {
    render(Skeleton);
    const el = document.querySelector("[role='status']")!;
    expect(el).toHaveClass("ax-skeleton");
    expect(el).toHaveAttribute("aria-label", "加载中");
    expect(el.querySelectorAll(".ax-skeleton__block")).toHaveLength(3);
  });

  it("首行 md、末行 last 修饰", () => {
    render(Skeleton, { props: { lines: 4 } });
    const blocks = document.querySelectorAll(".ax-skeleton__block");
    expect(blocks).toHaveLength(4);
    expect(blocks[0]).toHaveClass("ax-skeleton__block--md");
    expect(blocks[3]).toHaveClass("ax-skeleton__block--last");
  });

  it("lines 至少 1", () => {
    render(Skeleton, { props: { lines: 0 } });
    expect(document.querySelectorAll(".ax-skeleton__block")).toHaveLength(1);
  });

  it("组合骨架：40px 圆头像 + 标题 + 两行", () => {
    render(Skeleton, { props: { avatar: true, lines: 5 } });
    const el = document.querySelector(".ax-skeleton--avatar")!;
    expect(el.querySelector(".ax-skeleton__avatar")).not.toBeNull();
    expect(el.querySelectorAll(".ax-skeleton__block")).toHaveLength(3);
    expect(el.querySelector(".ax-skeleton__block--title")).toHaveClass("ax-skeleton__block--md");
  });

  it("label 可自定义播报", () => {
    render(Skeleton, { props: { label: "正在加载藏品" } });
    expect(document.querySelector("[role='status']")).toHaveAttribute("aria-label", "正在加载藏品");
  });
});
