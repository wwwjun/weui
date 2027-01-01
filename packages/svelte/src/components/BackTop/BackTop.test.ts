import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import BackTop from "./BackTop.svelte";

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true });
}

describe("BackTop", () => {
  afterEach(() => setScrollY(0));

  it("滚动 > 400px 出现；隐藏时不参与交互与无障碍树", () => {
    setScrollY(0);
    render(BackTop, { props: {} });
    // aria-hidden 元素被 role 查询一律排除（本仓库已知行为），用 DOM 查询断言
    const button = document.querySelector(".ax-backtop")!;
    expect(button.className).toContain("ax-backtop--hidden");
    expect(button).toHaveAttribute("aria-hidden", "true");
    expect(button).toHaveAttribute("tabindex", "-1");
    setScrollY(401);
    fireEvent.scroll(window);
    expect(button.className).not.toContain("ax-backtop--hidden");
    expect(button).not.toHaveAttribute("aria-hidden");
    expect(button).toHaveAttribute("tabindex", "0");
    // 回到 400 以内再隐藏
    setScrollY(400);
    fireEvent.scroll(window);
    expect(button.className).toContain("ax-backtop--hidden");
  });

  it("visibilityHeight 可调", () => {
    setScrollY(300);
    render(BackTop, { props: { visibilityHeight: 200 } });
    const button = screen.getByRole("button", { name: "回到顶部" });
    expect(button.className).not.toContain("ax-backtop--hidden");
  });

  it("点击平滑回顶并回调", () => {
    const onClick = vi.fn();
    const scrollTo = vi.fn();
    Object.defineProperty(window, "scrollTo", { value: scrollTo, configurable: true, writable: true });
    setScrollY(500);
    render(BackTop, { props: { onClick } });
    fireEvent.click(screen.getByRole("button", { name: "回到顶部" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("reduced-motion 下直接跳顶", () => {
    const matchMedia = vi.spyOn(window, "matchMedia");
    matchMedia.mockImplementation(((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia);
    const scrollTo = vi.fn();
    Object.defineProperty(window, "scrollTo", { value: scrollTo, configurable: true, writable: true });
    setScrollY(500);
    render(BackTop, { props: {} });
    fireEvent.click(screen.getByRole("button", { name: "回到顶部" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    matchMedia.mockRestore();
  });
});

describe("BackTop 自定义 target", () => {
  it("自定义 target：监听容器滚动而非 window；点击只回滚该容器", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const containerScrollTo = vi.fn();
    const windowScrollTo = vi.fn();
    Object.defineProperty(window, "scrollTo", { value: windowScrollTo, configurable: true, writable: true });
    Object.defineProperty(host, "scrollTo", { value: containerScrollTo, configurable: true, writable: true });

    render(BackTop, { props: { target: () => host } });
    // 隐藏态 aria-hidden，role 查询排除；用 DOM 查询
    const button = document.querySelector(".ax-backtop")!;
    expect(button.className).toContain("ax-backtop--hidden");
    // 容器内滚动 > 400 出现（window.scrollY 一直是 0，页面不滚动）
    Object.defineProperty(host, "scrollTop", { value: 500, configurable: true, writable: true });
    fireEvent.scroll(host);
    expect(button.className).not.toContain("ax-backtop--hidden");
    // 点击回滚该容器，不滚动整个页面
    fireEvent.click(button);
    expect(containerScrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(windowScrollTo).not.toHaveBeenCalled();
    host.remove();
  });
});
