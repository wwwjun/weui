import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CheckboxHarness from "./Checkbox.test.harness.svelte";
import Checkbox from "./Checkbox.svelte";
import RadioHarness from "./Radio.test.harness.svelte";
import CheckGroupHarness from "./CheckGroup.test.harness.svelte";

describe("Checkbox", () => {
  it("整行可点：点击标签文字切换", async () => {
    const user = userEvent.setup();
    render(CheckboxHarness, { props: { text: "同意服务条款" } });
    const checkbox = screen.getByRole("checkbox", { name: "同意服务条款" });
    expect(checkbox).not.toBeChecked();
    await user.click(screen.getByText("同意服务条款"));
    expect(checkbox).toBeChecked();
  });

  it("空格键切换", async () => {
    const user = userEvent.setup();
    render(CheckboxHarness, { props: { text: "订阅" } });
    const checkbox = screen.getByRole("checkbox", { name: "订阅" });
    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();
  });

  it("半选：通过原生 indeterminate 暴露给辅助技术", async () => {
    const { rerender } = render(Checkbox, { props: { indeterminate: true, children: undefined } });
    expect(screen.getByRole("checkbox")).toHaveProperty("indeterminate", true);
    await rerender({ indeterminate: false, children: undefined });
    expect(screen.getByRole("checkbox")).toHaveProperty("indeterminate", false);
  });

  it("禁用：原生 disabled，点击整行也不切换", async () => {
    const user = userEvent.setup();
    render(CheckboxHarness, { props: { text: "已停用", disabled: true } });
    const checkbox = screen.getByRole("checkbox", { name: "已停用" });
    expect(checkbox).toBeDisabled();
    await user.click(screen.getByText("已停用"));
    expect(checkbox).not.toBeChecked();
  });

  it("没有可见文字时用 aria-label 提供名称", () => {
    render(CheckboxHarness, { props: { ariaLabel: "全选当前页" } });
    expect(screen.getByRole("checkbox", { name: "全选当前页" })).toBeInTheDocument();
  });
});

describe("Radio", () => {
  it("同一 name 的单选项互斥，键盘方向键可切换", async () => {
    const user = userEvent.setup();
    render(RadioHarness);
    const small = screen.getByRole("radio", { name: "小" });
    const large = screen.getByRole("radio", { name: "大" });
    await user.click(small);
    expect(small).toBeChecked();
    small.focus();
    await user.keyboard("{ArrowRight}");
    expect(large).toBeChecked();
    expect(small).not.toBeChecked();
  });
});

describe("CheckGroup", () => {
  it("role=group，文字标签作为可访问名称", () => {
    render(CheckGroupHarness, { props: { label: "通知方式" } });
    expect(screen.getByRole("group", { name: "通知方式" })).toHaveClass("ax-check-group");
  });

  it("非字符串标签通过 aria-labelledby 关联", () => {
    render(CheckGroupHarness, { props: { richLabel: true } });
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("aria-labelledby");
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)).toHaveTextContent("通知方式");
  });

  it("竖排布局", () => {
    render(CheckGroupHarness, { props: { orientation: "vertical" } });
    expect(screen.getByRole("group")).toHaveClass("ax-check-group--vertical");
  });

  it("标准 HTML 属性透传到容器；role 与可访问名称仍由组件掌管", async () => {
    const { rerender } = render(CheckGroupHarness, {
      props: { id: "mount", title: "装裱形式", testId: "mount-group", style: "margin-top: 4px" },
    });
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("id", "mount");
    expect(group).toHaveAttribute("title", "装裱形式");
    expect(group).toHaveAttribute("data-testid", "mount-group");
    expect(group).toHaveStyle({ marginTop: "4px" });

    // 名称只认 label：直接传入的 aria-labelledby 不生效
    await rerender({ ariaLabelledby: "elsewhere" });
    expect(screen.getByRole("group")).not.toHaveAttribute("aria-labelledby");
  });
});
