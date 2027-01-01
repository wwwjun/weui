import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TreeSelect from "./TreeSelect.svelte";
import type { TreeNode } from "../Tree/Tree.svelte";

const data: TreeNode[] = [
  {
    key: "song",
    title: "宋代",
    children: [
      { key: "fan", title: "范宽" },
      { key: "guo", title: "郭熙" },
    ],
  },
  { key: "yuan", title: "元代" },
];

describe("TreeSelect", () => {
  it("触发器 placeholder → 选中后显示祖先路径弱化 + 当前项", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(TreeSelect, { props: { data, onChange } });
    const trigger = screen.getByRole("button", { expanded: false });
    expect(trigger).toHaveTextContent("请选择");
    await user.click(trigger);
    // 展开父级后再选叶子
    await user.click(screen.getByRole("button", { name: "展开 宋代" }));
    await user.click(screen.getByText("范宽"));
    expect(onChange).toHaveBeenCalledWith("fan");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("范宽");
  });

  it("传参正确性：受控 value 回显路径，外部改 value 跟随更新", async () => {
    const { rerender } = render(TreeSelect, { props: { data, value: "guo" } });
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("郭熙");
    // 真正受控：外部改 value（绑定名不静默落到 attrs），回显跟随
    await rerender({ props: { data, value: "fan" } });
    expect(trigger).toHaveTextContent("范宽");
    expect(trigger).not.toHaveTextContent("郭熙");
  });

  it("Esc 关闭面板（浮层通用路径）", async () => {
    const user = userEvent.setup();
    render(TreeSelect, { props: { data } });
    const trigger = screen.getByRole("button");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const tree = document.querySelector("[role='tree']")!;
    fireEvent.keyDown(tree, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("受控深层选中：面板打开即展开祖先链并高亮选中项", async () => {
    const user = userEvent.setup();
    render(TreeSelect, { props: { data, value: "fan" } });
    await user.click(screen.getByRole("button"));
    // 祖先「宋代」已展开，树内「范宽」立即可见且高亮（触发器上另有同名文案）
    const row = document.querySelector("[role='tree'] .ax-tree__row--selected")!;
    expect(row).toHaveTextContent("范宽");
  });
});
