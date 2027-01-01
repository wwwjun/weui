import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Badge from "./Badge.vue";

describe("Badge", () => {
  it("计数：0 隐藏（宿主原样渲染）", () => {
    render(Badge, { props: { count: 0 }, slots: { default: "消息" } });
    expect(screen.getByText("消息")).toBeInTheDocument();
    expect(document.querySelector(".ax-badge__count")).toBeNull();
  });

  it("计数：1–99 直显；超出截断为 99+", () => {
    const { unmount } = render(Badge, { props: { count: 12 }, slots: { default: "消息" } });
    expect(screen.getByText("12")).toHaveClass("ax-badge__count");
    unmount();
    render(Badge, { props: { count: 200 }, slots: { default: "消息" } });
    expect(screen.getByText("99+")).toHaveClass("ax-badge__count");
  });

  it("overflow 可调截断上限", () => {
    render(Badge, { props: { count: 50, overflow: 9 }, slots: { default: "消息" } });
    expect(screen.getByText("9+")).toHaveClass("ax-badge__count");
  });

  it("showZero 显示 0", () => {
    render(Badge, { props: { count: 0, showZero: true }, slots: { default: "消息" } });
    expect(screen.getByText("0")).toHaveClass("ax-badge__count");
  });

  it("圆点：role=img + 可访问名称（默认「有新内容」）", () => {
    render(Badge, { props: { dot: true }, slots: { default: "消息" } });
    const dot = screen.getByRole("img", { name: "有新内容" });
    expect(dot).toHaveClass("ax-badge__dot");
  });

  it("圆点标签可自定义", () => {
    render(Badge, { props: { dot: true, dotLabel: "有新消息" }, slots: { default: "消息" } });
    expect(screen.getByRole("img", { name: "有新消息" })).toBeInTheDocument();
  });

  it("无宿主时独立渲染（inline）", () => {
    render(Badge, { props: { count: 3 } });
    const el = document.querySelector(".ax-badge--inline")!;
    expect(el).toHaveClass("ax-badge");
    expect(el.querySelector(".ax-badge__count")).toHaveTextContent("3");
  });

  it("圆点与计数同时提供时圆点优先", () => {
    render(Badge, { props: { dot: true, count: 5 }, slots: { default: "消息" } });
    expect(screen.getByRole("img", { name: "有新内容" })).toBeInTheDocument();
    expect(document.querySelector(".ax-badge__count")).toBeNull();
  });
});
