import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Card from "./Card.vue";

describe("Card", () => {
  it("基础结构：标题 / 正文 / 封面；默认 md 内边距（无修饰类）", () => {
    render(Card, {
      slots: { title: "山水集", default: "正文内容", cover: "<img />" },
    });
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("山水集");
    expect(document.querySelector(".ax-card__text")).toHaveTextContent("正文内容");
    expect(document.querySelector(".ax-card__cover")).toBeInTheDocument();
    expect(document.querySelector(".ax-card__body")!.className).not.toContain("ax-card__body--");
  });

  it("pad 档位修饰类；extra 与标题同基线", () => {
    render(Card, {
      props: { pad: "lg" },
      slots: { title: "标题", extra: "更多", default: "正文" },
    });
    expect(document.querySelector(".ax-card__body")).toHaveClass("ax-card__body--lg");
    expect(document.querySelector(".ax-card__extra")).toHaveTextContent("更多");
  });

  it("actions 插槽最多渲染 3 个；actionsLayout 修饰", () => {
    render(Card, {
      props: { actionsLayout: "equal" },
      slots: { title: "标题", actions: ["一", "二", "三", "四"].map((t) => t) },
    });
    const actions = document.querySelectorAll(".ax-card__actions > span");
    expect(actions).toHaveLength(3);
    expect(document.querySelector(".ax-card__actions")).toHaveClass("ax-card__actions--equal");
  });

  it("整卡可点：role=button + tabIndex + Enter/Space 触发", async () => {
    const onClick = vi.fn();
    render(Card, {
      attrs: { onClick },
      slots: { title: "可点卡片", default: "内容" },
    });
    const card = screen.getByRole("button");
    expect(card).toHaveClass("ax-card--clickable");
    expect(card).toHaveAttribute("tabindex", "0");
    await userEvent.click(card);
    card.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    card.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("不可点时无 button role、不可聚焦", () => {
    render(Card, { slots: { title: "静态卡片" } });
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.querySelector(".ax-card")!.hasAttribute("tabindex")).toBe(false);
  });
});
