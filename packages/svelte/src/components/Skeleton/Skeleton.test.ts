import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Skeleton from "./Skeleton.svelte";

describe("Skeleton", () => {
  it("渲染 role=status 的加载占位", () => {
    render(Skeleton, { props: {} });
    expect(screen.getByRole("status", { name: "加载中" })).toBeInTheDocument();
  });

  it("lines 控制文本块行数", () => {
    render(Skeleton, { props: { lines: 5 } });
    expect(document.querySelectorAll(".ax-skeleton__block").length).toBe(5);
  });

  it("组合骨架：头像块 + 标题 + 两行", () => {
    render(Skeleton, { props: { avatar: true } });
    expect(document.querySelector(".ax-skeleton__avatar")).not.toBeNull();
    expect(document.querySelectorAll(".ax-skeleton__block").length).toBe(3);
    expect(document.querySelector(".ax-skeleton__block--md")).not.toBeNull();
  });

  it("块对辅助技术隐藏（载体为 body 容器）", () => {
    render(Skeleton, { props: { lines: 2 } });
    expect(document.querySelector(".ax-skeleton__body")).toHaveAttribute("aria-hidden", "true");
  });
});
