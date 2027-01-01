import { render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Icon from "./Icon.svelte";
import { PATHS } from "./names";

describe("Icon", () => {
  it("穷举全部图标名：都产出合法 svg 且绘制指令非空，无告警", () => {
    const names = Object.keys(PATHS);
    expect(names.length).toBeGreaterThan(30);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const name of names) {
      const { container } = render(Icon, { props: { name: name as never } });
      const svg = container.querySelector("svg.ax-icon")!;
      expect(svg, name).toBeTruthy();
      expect(svg.querySelector("path, circle"), name).toBeTruthy();
      expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    }
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it("默认作为装饰隐藏于辅助技术，尺寸 20", () => {
    const { container } = render(Icon, { props: { name: "search" } });
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("ax-icon", "ax-icon--md");
    expect(svg).toHaveAttribute("stroke-width", "1");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
  });

  it("传入 aria-label 时成为带名称的图像", () => {
    render(Icon, { props: { name: "close", "aria-label": "关闭", size: "sm" } });
    expect(screen.getByRole("img", { name: "关闭" })).toBeInTheDocument();
  });

  it("三档尺寸对应三个类名", () => {
    const { container } = render(Icon, { props: { name: "check", size: "sm" } });
    const sm = container.querySelector("svg")!;
    expect(sm).toHaveClass("ax-icon--sm");
    container.remove();
    const { container: c2 } = render(Icon, { props: { name: "check", size: "lg" } });
    expect(c2.querySelector("svg")).toHaveClass("ax-icon--lg");
    c2.remove();
  });

  it("实心圆点图标用填充绘制", () => {
    const { container } = render(Icon, { props: { name: "more" } });
    const dots = container.querySelectorAll("circle");
    expect(dots).toHaveLength(3);
    dots.forEach((dot) => expect(dot).toHaveAttribute("fill", "currentColor"));
  });
});
