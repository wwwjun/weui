import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AutoComplete from "./AutoComplete.svelte";

const options = [
  { value: "山水画" },
  { value: "山居图" },
  { value: "花鸟册" },
  { value: "行书卷", disabled: true },
];

describe("AutoComplete", () => {
  it("输入后展示包含匹配的建议列表；空输入不展示", async () => {
    const user = userEvent.setup();
    render(AutoComplete, { props: { options } });
    const input = screen.getByRole("combobox");
    expect(document.querySelectorAll("[role='option']").length).toBe(0);
    await user.type(input, "山");
    const matched = document.querySelectorAll("[role='option']");
    expect(matched.length).toBe(2);
    expect(matched[0]).toHaveTextContent("山水画");
  });

  it("匹配段 500 字重（strong）", async () => {
    const user = userEvent.setup();
    render(AutoComplete, { props: { options, defaultValue: "山" } });
    await user.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option")[0]!.querySelector("strong")).toHaveTextContent("山");
  });

  it("上下键漫游 + Enter 选中回填；Esc 关闭", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(AutoComplete, { props: { options, onSelect } });
    const input = screen.getByRole("combobox");
    await user.type(input, "山");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("山居图");
    expect(input).toHaveValue("山居图");
    // Esc 再开再关
    await user.type(input, "花");
    await user.keyboard("{Escape}");
    expect(document.querySelectorAll("[role='option']").length).toBe(0);
  });

  it("关闭态不输出悬空 aria-controls；打开后指向 listbox，输入框带自动 id", async () => {
    const user = userEvent.setup();
    render(AutoComplete, { props: { options } });
    const input = screen.getByRole("combobox");
    expect(input.id).toBeTruthy();
    expect(input).not.toHaveAttribute("aria-controls");

    await user.type(input, "山");
    const listbox = document.querySelector<HTMLElement>('[role="listbox"]');
    expect(listbox).not.toBeNull();
    expect(input).toHaveAttribute("aria-controls", listbox!.id);

    // 键盘激活项指向真实选项
    await user.keyboard("{ArrowDown}");
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId!)).not.toBeNull();
  });

  it("禁用建议不可选中", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(AutoComplete, { props: { options, onSelect } });
    await user.type(screen.getByRole("combobox"), "行书");
    await user.keyboard("{Enter}");
    expect(onSelect).not.toHaveBeenCalled();
  });
});
