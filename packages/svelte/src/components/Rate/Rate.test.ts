import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Rate from "./Rate.svelte";

describe("Rate", () => {
  it("5 个线性图形 + 文字结果（4.0 / 5）", () => {
    render(Rate, { props: { defaultValue: 4, readOnly: true } });
    expect(screen.getAllByTestId("ax-rate-star")).toHaveLength(5);
    expect(screen.getByText("4.0 / 5")).toBeInTheDocument();
  });

  it("选中 action + 实心；未选空心（不只靠颜色）", () => {
    render(Rate, { props: { defaultValue: 2, readOnly: true } });
    const stars = screen.getAllByTestId("ax-rate-star");
    expect(stars[0]).toHaveClass("ax-rate__star--filled");
    expect(stars[1]).toHaveClass("ax-rate__star--filled");
    expect(stars[2]).not.toHaveClass("ax-rate__star--filled");
  });

  it("点击评分；onChange 回调", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Rate, { props: { onChange } });
    await user.click(screen.getByRole("radio", { name: "4 星" }));
    expect(onChange).toHaveBeenCalledWith(4, 0);
    expect(screen.getByRole("radio", { name: "4 星" })).toBeChecked();
  });

  it("悬停预览：划过到第 n 颗按 n 星显示，离开恢复实际值", async () => {
    render(Rate, { props: { defaultValue: 2 } });
    const stars = screen.getAllByTestId("ax-rate-star");
    fireEvent.mouseEnter(stars[3]!);
    expect(stars[2]).toHaveClass("ax-rate__star--filled");
    expect(stars[3]).toHaveClass("ax-rate__star--filled");
    expect(screen.getByText("4.0 / 5")).toBeInTheDocument();
    fireEvent.mouseLeave(stars[0]!.parentElement!);
    await new Promise((r) => setTimeout(r, 0));
    expect(stars[3]).not.toHaveClass("ax-rate__star--filled");
    expect(screen.getByText("2.0 / 5")).toBeInTheDocument();
  });

  it("左右键调整", async () => {
    const user = userEvent.setup();
    render(Rate, { props: { defaultValue: 2 } });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "2 星" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "3 星" })).toBeChecked();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "1 星" })).toBeChecked();
  });
});
