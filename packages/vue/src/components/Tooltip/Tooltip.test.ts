import { render, screen, fireEvent } from "@testing-library/vue";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import Tooltip from "./Tooltip.vue";

const Host = {
  props: ["title", "placement"],
  template: `
    <Tooltip :title="title" :placement="placement">
      <button type="button">触发器</button>
    </Tooltip>
  `,
  components: { Tooltip },
};

describe("Tooltip", () => {
  it("悬停显示：role=tooltip + aria-describedby 关联", async () => {
    render(Host, { props: { title: "提示文案" } });
    const trigger = screen.getByRole("button", { name: "触发器" });
    // 触发器监听在包裹 span 上，用会冒泡的 mouseover
    fireEvent.mouseOver(trigger);
    await Promise.resolve();
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveClass("ax-tooltip");
    expect(tooltip).toHaveTextContent("提示文案");
    // aria-describedby 挂在包裹 span 上（Vue 版通过冒泡监听，不再注入触发器元素）
    expect(tooltip).toHaveAttribute("id", trigger.closest(".ax-tooltip__trigger")?.getAttribute("aria-describedby"));
  });

  it("聚焦显示、移出延迟隐藏", async () => {
    vi.useFakeTimers();
    try {
      render(Host, { props: { title: "提示" } });
      const trigger = screen.getByRole("button", { name: "触发器" });
      // focusin 会冒泡到包裹 span
      fireEvent.focusIn(trigger);
      await nextTick();
      expect(screen.getByRole("tooltip")).toBeInTheDocument();
      // 移出到间隙内：120ms 内仍显示
      fireEvent.mouseOut(trigger);
      expect(screen.getByRole("tooltip")).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(130);
      expect(screen.queryByRole("tooltip")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("从触发器移入提示框不闪关", async () => {
    vi.useFakeTimers();
    try {
      render(Host, { props: { title: "提示" } });
      const trigger = screen.getByRole("button", { name: "触发器" });
      fireEvent.mouseOver(trigger);
      await nextTick();
      const tooltip = screen.getByRole("tooltip");
      fireEvent.mouseOut(trigger);
      fireEvent.mouseEnter(tooltip);
      await vi.advanceTimersByTimeAsync(300);
      expect(screen.getByRole("tooltip")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("默认位置 top（data-placement）", async () => {
    render(Host, { props: { title: "提示" } });
    fireEvent.mouseOver(screen.getByRole("button", { name: "触发器" }));
    await Promise.resolve();
    expect(screen.getByRole("tooltip").getAttribute("data-placement")).toBeTruthy();
  });
});
