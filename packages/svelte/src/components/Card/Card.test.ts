import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Card.test.harness.svelte";

describe("Card", () => {
  it("渲染标题 + 正文；默认 pad md", () => {
    render(Harness, { props: { title: "溪山行旅", text: "北宋范宽代表作，绢本水墨。" } });
    const root = screen.getByText("北宋范宽代表作，绢本水墨。").closest(".ax-card")!;
    expect(root).toHaveClass("ax-card");
    const title = screen.getByText("溪山行旅");
    expect(title.tagName.toLowerCase()).toBe("h3");
    expect(title).toHaveClass("ax-card__title");
    expect(root.querySelector(".ax-card__body")).not.toHaveClass("ax-card__body--md");
  });

  it("pad sm / lg 映射到对应类", () => {
    render(Harness, { props: { pad: "sm", text: "小内距" } });
    render(Harness, { props: { pad: "lg", text: "大内距" } });
    const [sm, lg] = ["小内距", "大内距"].map((t) => screen.getByText(t).closest(".ax-card")!) as [HTMLElement, HTMLElement];
    expect(sm.querySelector(".ax-card__body")).toHaveClass("ax-card__body--sm");
    expect(lg.querySelector(".ax-card__body")).toHaveClass("ax-card__body--lg");
  });

  it("cover 渲染在顶部封面容器内", () => {
    render(Harness, { props: { coverAlt: "封面", text: "正文" } });
    const cover = screen.getByRole("img", { name: "封面" }).closest(".ax-card__cover")!;
    expect(cover).toBeInTheDocument();
  });

  it("无 cover 时不渲染封面容器", () => {
    render(Harness, { props: { text: "正文" } });
    expect(document.querySelector(".ax-card__cover")).toBeNull();
  });

  it("操作行最多渲染 3 个，带 1px 上边的操作容器", () => {
    render(Harness, {
      props: { actionLabels: ["收藏", "分享", "下载", "第四个"], text: "正文" },
    });
    const actions = screen.getByText("收藏").closest(".ax-card__actions")!;
    expect(actions.querySelectorAll("button").length).toBe(3);
    expect(screen.queryByText("第四个")).toBeNull();
  });

  it("extra 渲染在标题行右侧容器内；仅 extra 无标题时也有标题行", () => {
    render(Harness, { props: { extra: "查看全部", text: "正文" } });
    const extra = screen.getByText("查看全部").closest(".ax-card__extra")!;
    expect(extra.parentElement).toHaveClass("ax-card__head");
    expect(extra.parentElement!.querySelector(".ax-card__title")).toBeNull();
  });

  it("actionsLayout 映射到对应布局类；默认 start 不加类", () => {
    render(Harness, { props: { actionLabels: ["甲"], text: "一" } });
    render(Harness, { props: { actionLabels: ["乙"], actionsLayout: "between", text: "二" } });
    render(Harness, { props: { actionLabels: ["丙"], actionsLayout: "equal", text: "三" } });
    const [s, b, e] = ["甲", "乙", "丙"].map((t) => screen.getByText(t).closest(".ax-card__actions")!);
    expect(s).not.toHaveClass("ax-card__actions--between");
    expect(b).toHaveClass("ax-card__actions--between");
    expect(e).toHaveClass("ax-card__actions--equal");
  });

  it("整卡可点：提供 button role、可聚焦，点击与回车 / 空格触发", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Harness, { props: { onclick: onClick, text: "可点卡片" } });
    const card = screen.getByText("可点卡片").closest(".ax-card") as HTMLElement;
    expect(card).toHaveAttribute("role", "button");
    expect(card).toHaveAttribute("tabindex", "0");
    await user.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
    card.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(card).toHaveClass("ax-card--clickable");
  });

  it("整卡可点时，点击卡片内部元素冒泡触发 onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(Harness, { props: { onclick: onClick, actionLabels: ["内部按钮"] } });
    await user.click(screen.getByText("内部按钮"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("不可点时无 role / tabindex / 点击类", () => {
    render(Harness, { props: { text: "静态卡片" } });
    const card = screen.getByText("静态卡片").closest(".ax-card")!;
    expect(card).not.toHaveAttribute("role");
    expect(card).not.toHaveAttribute("tabindex");
    expect(card).not.toHaveClass("ax-card--clickable");
  });
});
