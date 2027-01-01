import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi, afterEach } from "vitest";
import Harness from "./Carousel.test.harness.svelte";

const user = { click: (el: Element) => fireEvent.click(el) };

/** 劫持 setInterval/clearInterval：手动 tick 驱动轮转，避开 fake timers 与 Svelte flush 的冲突 */
function captureInterval() {
  const callbacks = new Map<number, () => void>();
  let nextId = 1;
  let lastDelay: number | undefined;
  const si = vi.spyOn(window, "setInterval").mockImplementation(((cb: () => void, delay?: number) => {
    const id = nextId++;
    callbacks.set(id, cb);
    lastDelay = delay;
    return id;
  }) as unknown as typeof window.setInterval);
  const ci = vi.spyOn(window, "clearInterval").mockImplementation(((id: number) => {
    callbacks.delete(id);
  }) as unknown as typeof window.clearInterval);
  return {
    get lastDelay() {
      return lastDelay;
    },
    tick() {
      for (const cb of [...callbacks.values()]) cb();
    },
    restore() {
      si.mockRestore();
      ci.mockRestore();
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Carousel", () => {
  it("渲染幻灯片 / 指示点 / 箭头；当前张可见，其余 aria-hidden", () => {
    render(Harness, { props: { autoplay: false } });
    const region = screen.getByRole("region", { name: "画卷轮播" });
    expect(region.getAttribute("aria-roledescription")).toBe("轮播");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "false");
    // 幻灯片容器 = 文本外层最近的 role=group 元素；初始当前张为第一张
    const slideOf = (text: string) => screen.getByText(text).closest("[role='group']")!;
    expect(slideOf("第一张")).not.toHaveAttribute("aria-hidden");
    expect(slideOf("第二张")).toHaveAttribute("aria-hidden");
    // 箭头
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    expect(slideOf("第一张")).toHaveAttribute("aria-hidden");
    expect(slideOf("第二张")).not.toHaveAttribute("aria-hidden");
    fireEvent.click(screen.getByRole("button", { name: "上一张" }));
    expect(screen.getByRole("tab", { name: "第 1 张" })).toHaveAttribute("aria-selected", "true");
  });

  it("键盘左右键切换", () => {
    render(Harness, { props: { autoplay: false } });
    fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "第 1 张" })).toHaveAttribute("aria-selected", "true");
  });

  it("自动播放按 ≥5s 间隔前进；暂停按钮停住；onChange 通知", () => {
    const capture = captureInterval();
    const onChange = vi.fn();
    render(Harness, { props: { interval: 1000, onChange } }); // 传入 1s 会被抬到 5s
    expect(capture.lastDelay).toBe(5000);
    // 每个 tick = 一个完整间隔
    capture.tick();
    expect(onChange).toHaveBeenCalledWith(1);
    // 暂停后不再前进（定时器已清除）
    fireEvent.click(screen.getByRole("button", { name: "暂停轮播" }));
    capture.tick();
    expect(onChange).toHaveBeenCalledTimes(1);
    // 恢复播放
    fireEvent.click(screen.getByRole("button", { name: "播放轮播" }));
    capture.tick();
    expect(onChange).toHaveBeenCalledWith(2);
    capture.restore();
  });

  it("指针悬停时暂停自动播放，移出恢复", () => {
    const capture = captureInterval();
    const onChange = vi.fn();
    render(Harness, { props: { onChange } });
    const region = screen.getByRole("region", { name: "画卷轮播" });
    fireEvent.mouseEnter(region);
    capture.tick();
    capture.tick();
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.mouseLeave(region);
    capture.tick();
    expect(onChange).toHaveBeenCalledWith(1);
    capture.restore();
  });

  it("reduced-motion 下不渲染暂停按钮、不自动播放", () => {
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
    render(Harness, { props: {} });
    expect(screen.queryByRole("button", { name: "暂停轮播" })).toBeNull();
    // 手动切换仍可用
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    matchMedia.mockRestore();
  });

  it("单张时不渲染箭头与指示点", () => {
    render(Harness, { props: { single: true, autoplay: false } });
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("button", { name: "下一张" })).toBeNull();
  });
});
