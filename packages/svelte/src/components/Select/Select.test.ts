import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Select from "./Select.svelte";

const options = [
  { value: "shan", label: "山水" },
  { value: "hua", label: "花鸟" },
  { value: "renwu", label: "人物", disabled: true },
];

describe("Select", () => {
  it("点击打开自绘面板；占位与箭头 aria-expanded", async () => {
    const user = userEvent.setup();
    render(Select, { props: { options, placeholder: "选一种题材" } });
    const trigger = screen.getByRole("button", { name: "选一种题材" });
    expect(trigger.querySelector(".ax-select__arrow")).not.toBeNull();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("单选：选中回显、onChange、面板关闭", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Select, { props: { options, defaultValue: ["shan"], onChange } });
    await user.click(screen.getByRole("button", { name: /山水/ }));
    await user.click(screen.getByRole("option", { name: "花鸟" }));
    expect(onChange).toHaveBeenCalledWith(["hua"]);
    expect(screen.queryByRole("listbox")).toBeNull();
    // 触发器回显新值
    expect(screen.getByRole("button", { name: /花鸟/ })).toBeInTheDocument();
  });

  it("选中项 action 文字 + 左侧 1px 竖线；disabled 不响应", async () => {
    const user = userEvent.setup();
    render(Select, { props: { options, defaultValue: ["shan"] } });
    await user.click(screen.getByRole("button", { name: /山水/ }));
    const selected = screen.getByRole("option", { name: "山水" });
    expect(selected).toHaveClass("ax-select__option--selected");
    expect(selected).toHaveAttribute("aria-selected", "true");
    const disabled = screen.getByRole("option", { name: "人物" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(screen.queryByRole("listbox")).not.toBeNull();
  });

  it("多选：面板保持开、弱化标签回显可移除", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(Select, { props: { options, multiple: true, defaultValue: ["shan"], onChange } });
    const trigger = document.querySelector(".ax-select__trigger")!;
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "花鸟" }));
    expect(onChange).toHaveBeenLastCalledWith(["shan", "hua"]);
    // 面板保持打开
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    // 回显标签带移除按钮
    const remove = screen.getByRole("button", { name: "移除 山水" });
    await user.click(remove);
    expect(onChange).toHaveBeenLastCalledWith(["hua"]);
  });

  it("多选 >3 折叠 +N，末行有「添加」入口", () => {
    const many = options.concat(
      { value: "jie", label: "界画" },
      { value: "mo", label: "没骨" },
    );
    render(Select, {
      props: { options: many, multiple: true, defaultValue: ["shan", "hua", "renwu", "jie", "mo"] },
    });
    // renwu 已禁用但值仍回显
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.getByText("添加")).toBeInTheDocument();
    expect(screen.queryByText("界画")).toBeNull();
  });

  it("Esc 关闭面板", async () => {
    const user = userEvent.setup();
    render(Select, { props: { options } });
    await user.click(screen.getByRole("button", { name: /请选择/ }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
