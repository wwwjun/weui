import { render, screen, fireEvent } from "@testing-library/vue";
import { defineComponent, h, nextTick, ref } from "vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TreeSelect from "./TreeSelect.vue";
import type { TreeNode } from "../Tree/Tree.vue";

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
    const onChange = vi.fn();
    render(TreeSelect, { props: { data, onChange } });
    const trigger = screen.getByRole("button", { expanded: false });
    expect(trigger).toHaveTextContent("请选择");
    await userEvent.click(trigger);
    // 展开父级后再选叶子
    await userEvent.click(screen.getByRole("button", { name: "展开 宋代" }));
    await userEvent.click(screen.getByText("范宽"));
    expect(onChange).toHaveBeenCalledWith("fan");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("范宽");
  });

  it("传参正确性：受控 value 回显路径，外部改 value 跟随更新", async () => {
    // 真正受控：父组件外部改 value，回显跟随（不走内部选中态）
    let setOuter!: (x: string) => void;
    const Parent = defineComponent({
      setup() {
        const v = ref<string | undefined>("guo");
        setOuter = (x: string) => (v.value = x);
        return () => h(TreeSelect, { data, value: v.value, "onUpdate:value": (x: string | undefined) => (v.value = x) });
      },
    });
    render(Parent);
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("郭熙");
    // 外部把 value 改成 fan
    setOuter("fan");
    await nextTick();
    expect(trigger).toHaveTextContent("范宽");
    expect(trigger).not.toHaveTextContent("郭熙");
  });

  it("Esc 关闭面板（浮层通用路径）", async () => {
    render(TreeSelect, { props: { data } });
    const trigger = screen.getByRole("button");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const tree = document.querySelector("[role='tree']")!;
    fireEvent.keyDown(tree, { key: "Escape" });
    await Promise.resolve();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("受控深层选中：面板打开即展开祖先链并高亮选中项", async () => {
    render(TreeSelect, { props: { data, value: "fan" } });
    await userEvent.click(screen.getByRole("button"));
    // 祖先「宋代」已展开，树内「范宽」立即可见且高亮（触发器上另有同名文案）
    const row = document.querySelector("[role='tree'] .ax-tree__row--selected")!;
    expect(row).toHaveTextContent("范宽");
  });
});
