import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Harness from "./Tooltip.test.harness.svelte";

describe("Tooltip", () => {
  it("悬停显示 tooltip，aria-describedby 关联", async () => {
    render(Harness, { props: { title: "装裱术语：以薄纸托画心", textButton: "覆背" } });
    const trigger = screen.getByRole("button", { name: "覆背" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    // 关闭态面板不渲染，触发器不输出指向不存在节点的 aria-describedby
    expect(trigger).not.toHaveAttribute("aria-describedby");
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("装裱术语");
    expect(trigger).toHaveAttribute("aria-describedby", tip.id);
    // 移出后延迟 120ms 收起
    fireEvent.mouseLeave(trigger);
    expect(screen.queryByRole("tooltip")).not.toBeNull();
    await new Promise((r) => setTimeout(r, 150));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("移入提示框取消收起（mouse bridge 不闪关）", async () => {
    render(Harness, { props: { title: "装裱术语", textButton: "覆背" } });
    const trigger = screen.getByRole("button", { name: "覆背" });
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    // 移出触发器、移入提示框：延迟收起被取消
    fireEvent.mouseLeave(trigger);
    fireEvent.mouseEnter(tip);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByRole("tooltip")).not.toBeNull();
    // 移出提示框后才真正收起
    fireEvent.mouseLeave(tip);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("聚焦显示；纯文本触发器自带 tabindex", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { title: "帮助", plainText: "覆背" } });
    const trigger = screen.getByText("覆背");
    expect(trigger).toHaveAttribute("tabindex", "0");
    await user.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
