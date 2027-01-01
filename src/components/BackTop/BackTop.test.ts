import { render, screen, fireEvent } from "@testing-library/vue";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import BackTop from "./BackTop.vue";

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true });
}

describe("BackTop", () => {
  afterEach(() => setScrollY(0));

  it("滚动 > 400px 出现；隐藏时不参与交互与无障碍树", async () => {
    setScrollY(0);
    render(BackTop);
    // aria-hidden 元素被 role 查询一律排除（本仓库已知行为），用 DOM 查询断言
    const button = document.querySelector(".ax-backtop")!;
    expect(button.className).toContain("ax-backtop--hidden");
    expect(button.getAttribute("aria-hidden")).toBe("true");
    expect(button.getAttribute("tabindex")).toBe("-1");
    setScrollY(401);
    await fireEvent.scroll(window);
    expect(button.className).not.toContain("ax-backtop--hidden");
    expect(button.getAttribute("aria-hidden")).toBeNull();
    expect(button.getAttribute("tabindex")).toBe("0");
    // 回到 400 以内再隐藏
    setScrollY(400);
    await fireEvent.scroll(window);
    expect(button.className).toContain("ax-backtop--hidden");
  });

  it("visibilityHeight 可调", async () => {
    setScrollY(300);
    render(BackTop, { props: { visibilityHeight: 200 } });
    // onMounted 内的可见性更新为异步渲染
    await nextTick();
    const button = screen.getByRole("button", { name: "回到顶部" });
    expect(button.className).not.toContain("ax-backtop--hidden");
  });

  it("点击平滑回顶并回调", async () => {
    const onClick = vi.fn();
    const scrollTo = vi.fn();
    Object.defineProperty(window, "scrollTo", { value: scrollTo, configurable: true, writable: true });
    setScrollY(500);
    render(BackTop, { attrs: { onClick } });
    await nextTick();
    await fireEvent.click(screen.getByRole("button", { name: "回到顶部" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("reduced-motion 下直接跳顶", async () => {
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
    render(BackTop);
    await nextTick();
    await fireEvent.click(screen.getByRole("button", { name: "回到顶部" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    matchMedia.mockRestore();
  });

  it("自定义 target：监听容器滚动而非 window；点击只回滚该容器", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const containerScrollTo = vi.fn();
    const windowScrollTo = vi.fn();
    Object.defineProperty(window, "scrollTo", { value: windowScrollTo, configurable: true, writable: true });
    Object.defineProperty(host, "scrollTo", { value: containerScrollTo, configurable: true, writable: true });

    render(BackTop, { props: { target: () => host } });
    await nextTick();
    // 隐藏态 aria-hidden，role 查询排除；用 DOM 查询
    const button = document.querySelector(".ax-backtop")!;
    expect(button.className).toContain("ax-backtop--hidden");
    // 容器内滚动 > 400 出现（window.scrollY 一直是 0，页面不滚动）
    Object.defineProperty(host, "scrollTop", { value: 500, configurable: true, writable: true });
    await fireEvent.scroll(host);
    expect(button.className).not.toContain("ax-backtop--hidden");
    // 点击回滚该容器，不滚动整个页面
    await fireEvent.click(button);
    expect(containerScrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(windowScrollTo).not.toHaveBeenCalled();
    host.remove();
  });
});
