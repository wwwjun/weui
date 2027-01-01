import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Harness from "./FloatButton.test.harness.svelte";

describe("FloatButton", () => {
  it("渲染图标按钮；aria-label 必填；点击回调", () => {
    const onClick = vi.fn();
    render(Harness, { props: { ariaLabel: "新建画卷", onClick } });
    const button = screen.getByRole("button", { name: "新建画卷" });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    // 无 dot
    expect(document.querySelector(".ax-floatbutton__dot")).toBeNull();
  });

  it("dot 徽标渲染且 aria-hidden", () => {
    render(Harness, { props: { ariaLabel: "消息", dot: true } });
    const dot = document.querySelector(".ax-floatbutton__dot")!;
    expect(dot).toBeInTheDocument();
    expect(dot.getAttribute("aria-hidden")).toBe("true");
  });

  it("disabled 使用原生 disabled（真实浏览器不产生 click，fireEvent 会绕过，故断言禁用态本身）", () => {
    const onClick = vi.fn();
    render(Harness, { props: { ariaLabel: "禁用操作", disabled: true, onClick } });
    expect(screen.getByRole("button", { name: "禁用操作" })).toBeDisabled();
  });

  it("组内按钮不再各自 fixed（position: static 生效由 CSS 保证，这里验证结构与堆叠容器）", () => {
    render(Harness, { props: { group: true } });
    const group = document.querySelector(".ax-floatbutton-group")!;
    expect(group.querySelectorAll(".ax-floatbutton")).toHaveLength(2);
  });
});
