import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Harness from "./Tag.test.harness.svelte";

describe("Tag", () => {
  it.each([
    ["outline", "ax-tag--outline"],
    ["soft", "ax-tag--soft"],
    ["solid", "ax-tag--solid"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(Harness, { props: { variant, text: "标签" } });
    expect(screen.getByText("标签").closest(".ax-tag")).toHaveClass("ax-tag", cls);
  });

  it("可关闭：关闭按钮带 aria-label，点击触发 onclose", async () => {
    const user = userEvent.setup();
    const onclose = vi.fn();
    render(Harness, { props: { closable: true, onclose, text: "宋代绘画" } });
    const close = screen.getByRole("button", { name: "移除标签" });
    await user.click(close);
    expect(onclose).toHaveBeenCalledTimes(1);
  });

  it("可关闭：自定义关闭按钮名称", () => {
    render(Harness, { props: { closable: true, closeLabel: "删除" } });
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();
  });

  it("可勾选：渲染为 aria-pressed 的按钮，非受控点击切换", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { selectable: true, defaultPressed: false, text: "水墨" } });
    const tag = screen.getByRole("button", { name: "水墨" });
    expect(tag).toHaveAttribute("aria-pressed", "false");
    await user.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "true");
    expect(tag).toHaveClass("is-selected");
  });

  it("可勾选：受控时不自行改变状态，并回调 onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Harness, { props: { selectable: true, pressed: false, onPressedChange, text: "水墨" } });
    const tag = screen.getByRole("button", { name: "水墨" });
    await user.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("可勾选且禁用：原生 disabled，不响应点击", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(Harness, { props: { selectable: true, disabled: true, pressed: false, onPressedChange, text: "水墨" } });
    const tag = screen.getByRole("button", { name: "水墨" });
    expect(tag).toBeDisabled();
    await user.click(tag);
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("带总数：名称后显示等宽数字，并计入可访问名称", () => {
    render(Harness, { props: { count: 12, text: "山水" } });
    expect(document.querySelector(".ax-tag__count")).toHaveTextContent("12");
    expect(screen.getByText("山水").closest(".ax-tag")).toHaveTextContent("山水12");
  });

  it("可勾选且带总数：总数随可访问名称读出", () => {
    render(Harness, { props: { selectable: true, pressed: false, count: 12, text: "山水" } });
    expect(screen.getByRole("button", { name: "山水12" })).toBeInTheDocument();
  });

  it("计数为 0 时整个标签不渲染", () => {
    render(Harness, { props: { count: 0, text: "人物" } });
    expect(screen.queryByText("人物")).toBeNull();
  });

  it("可勾选时不渲染关闭按钮（按钮内不能再嵌按钮）", () => {
    render(Harness, { props: { selectable: true, pressed: false, closable: true, text: "花鸟" } });
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
  });
});
