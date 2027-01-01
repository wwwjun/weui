import { render, screen, fireEvent } from "@testing-library/vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import { Carousel } from "./Carousel";
import type { VNode } from "vue";

function renderCarousel(overrides?: Record<string, unknown>, onChange?: (index: number) => void) {
  const slides: VNode[] = [h("div", "第一张"), h("div", "第二张"), h("div", "第三张")];
  return render(Carousel, {
    props: { ariaLabel: "画卷轮播", slides, ...overrides, ...(onChange ? { onChange } : {}) },
  });
}

describe("Carousel", () => {
  afterEach(() => vi.useRealTimers());

  it("渲染幻灯片 / 指示点 / 箭头；当前张可见，其余 aria-hidden", async () => {
    renderCarousel({ autoplay: false });
    const region = screen.getByRole("region", { name: "画卷轮播" });
    expect(region.getAttribute("aria-roledescription")).toBe("轮播");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "第 2 张" }).getAttribute("aria-selected")).toBe("false");
    // 幻灯片容器 = 文本外层最近的 role=group 元素；初始当前张为第一张
    const slideOf = (text: string) => screen.getByText(text).closest("[role='group']")!;
    expect(slideOf("第一张").getAttribute("aria-hidden")).toBeNull();
    expect(slideOf("第二张").getAttribute("aria-hidden")).toBe("true");
    // 箭头
    await fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    await nextTick();
    expect(screen.getByRole("tab", { name: "第 2 张" }).getAttribute("aria-selected")).toBe("true");
    expect(slideOf("第一张").getAttribute("aria-hidden")).toBe("true");
    expect(slideOf("第二张").getAttribute("aria-hidden")).toBeNull();
    await fireEvent.click(screen.getByRole("button", { name: "上一张" }));
    await nextTick();
    expect(screen.getByRole("tab", { name: "第 1 张" }).getAttribute("aria-selected")).toBe("true");
  });

  it("键盘左右键切换", async () => {
    renderCarousel({ autoplay: false });
    await fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowRight" });
    await nextTick();
    expect(screen.getByRole("tab", { name: "第 2 张" }).getAttribute("aria-selected")).toBe("true");
    await fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowLeft" });
    await nextTick();
    expect(screen.getByRole("tab", { name: "第 1 张" }).getAttribute("aria-selected")).toBe("true");
  });

  it("自动播放按 ≥5s 间隔前进；暂停按钮停住；onChange 通知", async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    renderCarousel({ interval: 1000 }, onChange); // 传入 1s 会被抬到 5s
    await vi.advanceTimersByTimeAsync(4900);
    expect(onChange).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(onChange).toHaveBeenCalledWith(1);
    // 暂停后不再前进
    await fireEvent.click(screen.getByRole("button", { name: "暂停轮播" }));
    await vi.advanceTimersByTimeAsync(30000);
    expect(onChange).toHaveBeenCalledTimes(1);
    // 恢复播放
    await fireEvent.click(screen.getByRole("button", { name: "播放轮播" }));
    await vi.advanceTimersByTimeAsync(5000);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("指针悬停时暂停自动播放，移出恢复", async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    renderCarousel({}, onChange);
    const region = screen.getByRole("region", { name: "画卷轮播" });
    await fireEvent.mouseEnter(region);
    await vi.advanceTimersByTimeAsync(12000);
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.mouseLeave(region);
    await vi.advanceTimersByTimeAsync(5000);
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("reduced-motion 下不渲染暂停按钮、不自动播放", async () => {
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
    renderCarousel();
    expect(screen.queryByRole("button", { name: "暂停轮播" })).toBeNull();
    // 手动切换仍可用
    await fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    await nextTick();
    expect(screen.getByRole("tab", { name: "第 2 张" }).getAttribute("aria-selected")).toBe("true");
    matchMedia.mockRestore();
  });

  it("单张时不渲染箭头与指示点", () => {
    render(Carousel, {
      props: { ariaLabel: "单图", slides: [h("div", "唯一一张")] },
    });
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("button", { name: "下一张" })).toBeNull();
  });
});
