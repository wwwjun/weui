import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Cascader from "./Cascader.svelte";
import type { CascaderOption } from "./Cascader.svelte";

const options: CascaderOption[] = [
  {
    key: "song",
    title: "宋代",
    children: [
      { key: "northern", title: "北宋", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
      { key: "southern", title: "南宋" },
    ],
  },
  { key: "yuan", title: "元代" },
];

describe("Cascader", () => {
  it("逐列展开：点开面板第一列 → 逐级展开分列；同级替换后续列；叶子确认回填路径", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Cascader, { props: { options, onChange } });
    const trigger = screen.getByRole("button", { name: /请选择/ });
    await user.click(trigger);
    // 第一列
    await user.click(screen.getByRole("treeitem", { name: /宋代/ }));
    // 第二列
    await user.click(screen.getByRole("treeitem", { name: /北宋/ }));
    // 第三列叶子
    await user.click(screen.getByRole("treeitem", { name: /范宽/ }));
    expect(onChange).toHaveBeenCalledWith("fan", ["宋代", "北宋", "范宽"]);
    expect(trigger).toHaveTextContent("宋代 / 北宋 /");
    expect(trigger).toHaveTextContent("范宽");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    // 同级点另一项（叶子）替换后续列并直接提交
    const user2 = userEvent.setup();
    await user2.click(trigger);
    await user2.click(screen.getByRole("treeitem", { name: /宋代/ }));
    await user2.click(screen.getByRole("treeitem", { name: /元代/ }));
    expect(onChange).toHaveBeenLastCalledWith("yuan", ["元代"]);
    expect(screen.queryByRole("treeitem", { name: /北宋/ })).toBeNull();
  });

  it("受控回显：已选路径可视化，其余 text-muted", () => {
    render(Cascader, { props: { options, value: "fan" } });
    expect(screen.getByRole("button")).toHaveTextContent("宋代 / 北宋 /");
  });

  it("键盘：上下换项、右进子级、Enter 确认", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Cascader, { props: { options, onChange } });
    await user.click(screen.getByRole("button", { name: /请选择/ }));
    const first = document.querySelector<HTMLElement>("[data-cascader-depth='0'][data-cascader-key='song']")!;
    first.focus();
    // 右键进入「宋代」子级
    fireEvent.keyDown(first, { key: "ArrowRight" });
    const northern = document.querySelector<HTMLElement>("[data-cascader-depth='1'][data-cascader-key='northern']")!;
    expect(northern).toBeTruthy();
    northern.focus();
    fireEvent.keyDown(northern, { key: "ArrowRight" });
    fireEvent.keyDown(document.querySelector<HTMLElement>("[data-cascader-depth='2'][data-cascader-key='fan']")!, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("fan", ["宋代", "北宋", "范宽"]);
  });

  it("禁用项不可展开", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const withDisabled: CascaderOption[] = [
      { key: "x", title: "禁用", disabled: true, children: [{ key: "y", title: "子项" }] },
      ...options,
    ];
    render(Cascader, { props: { options: withDisabled, onChange } });
    await user.click(screen.getByRole("button", { name: /请选择/ }));
    await user.click(screen.getByRole("treeitem", { name: /禁用/ }));
    expect(screen.queryByRole("treeitem", { name: /子项/ })).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("有子级的项 aria-expanded=true；右键聚焦新列首项", async () => {
    const user = userEvent.setup();
    render(Cascader, { props: { options } });
    await user.click(screen.getByRole("button", { name: /请选择/ }));
    const song = screen.getByRole("treeitem", { name: /宋代/ });
    expect(song).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("treeitem", { name: /元代/ })).not.toHaveAttribute("aria-expanded");
    song.focus();
    fireEvent.keyDown(song, { key: "ArrowRight" });
    // 新列打开后焦点落到首项「北宋」
    expect(document.activeElement).toBe(
      document.querySelector("[data-cascader-depth='1'][data-cascader-key='northern']"),
    );
  });
});
