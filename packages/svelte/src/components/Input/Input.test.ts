import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Harness from "./Input.test.harness.svelte";

describe("Input", () => {
  it("label[for] 与输入框 id 关联", () => {
    render(Harness, { props: { label: "姓名" } });
    const input = screen.getByLabelText("姓名");
    expect(input.tagName).toBe("INPUT");
    expect(document.querySelector("label[for]")).toHaveAttribute("for", input.id);
  });

  it("错误：aria-invalid=true，aria-describedby 指向错误文案节点", () => {
    render(Harness, { props: { label: "邮箱", error: "请输入有效的邮箱地址" } });
    const input = screen.getByLabelText("邮箱");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby")!.split(" ");
    expect(describedBy).toHaveLength(1);
    expect(document.getElementById(describedBy[0]!)).toHaveTextContent("请输入有效的邮箱地址");
    expect(document.getElementById(describedBy[0]!)).toHaveClass("ax-field__message--error");
  });

  it("无错误时 aria-describedby 指向帮助文案", () => {
    render(Harness, { props: { label: "用户名", helperText: "4 到 20 个字符" } });
    const input = screen.getByLabelText("用户名");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)).toHaveTextContent("4 到 20 个字符");
  });

  it("必填：标签前置星号，星号对辅助技术隐藏，原生 required 透传", () => {
    render(Harness, { props: { label: "手机号", required: true } });
    // 按可访问名称查询：星号对辅助技术隐藏，所以名称就是「手机号」
    const input = screen.getByRole("textbox", { name: "手机号" });
    expect(input).toBeRequired();
    expect(document.querySelector(".ax-field__required")).toHaveAttribute("aria-hidden", "true");
  });

  it("计数：非受控下随输入更新，超限转错误态", async () => {
    const user = userEvent.setup();
    render(Harness, { props: { label: "简介", showCount: true, maxLength: 5, defaultValue: "abc" } });
    const input = screen.getByLabelText("简介");
    expect(document.querySelector(".ax-field__count")).toHaveTextContent("3 / 5");
    expect(input).not.toHaveAttribute("aria-invalid");
    // 显示计数时不做原生截断，超限才可见
    expect(input).not.toHaveAttribute("maxlength");

    await user.type(input, "de");
    expect(document.querySelector(".ax-field__count")).toHaveTextContent("5 / 5");
    await user.type(input, "f");
    expect(document.querySelector(".ax-field__count")).toHaveTextContent("6 / 5");
    expect(document.querySelector(".ax-field__count")).toHaveClass("is-over");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby")!.split(" ");
    expect(document.getElementById(describedBy[describedBy.length - 1]!)).toHaveTextContent("6 / 5");
  });

  it("计数：受控 value 下同样可用", () => {
    render(Harness, { props: { showCount: true, maxLength: 4, value: "ab", onchange: () => {} } });
    expect(document.querySelector(".ax-field__count")).toHaveTextContent("2 / 4");
  });

  it("不显示计数时 maxLength 交给原生截断", () => {
    render(Harness, { props: { maxLength: 4 } });
    expect(document.querySelector("input")).toHaveAttribute("maxlength", "4");
    expect(document.querySelector(".ax-field__count")).toBeNull();
  });

  it("形态、档位、前置与后缀", () => {
    render(Harness, {
      props: { variant: "contained", size: "sm", withPrefix: true, withSuffix: true, ariaLabel: "搜索" },
    });
    const input = screen.getByLabelText("搜索");
    expect(input).toHaveClass("ax-input--contained", "ax-input--sm", "ax-input--with-prefix", "ax-input--with-suffix");
    expect(input.closest(".ax-input-wrap")).not.toBeNull();
    expect(document.querySelector(".ax-input__affix--start")).toHaveAttribute("aria-hidden", "true");
  });

  it("禁用使用原生 disabled", () => {
    render(Harness, { props: { ariaLabel: "备注", disabled: true } });
    expect(screen.getByLabelText("备注")).toBeDisabled();
  });

  it("保留使用方传入的 aria-describedby", () => {
    // 说明节点由测试自己插入
    const tip = document.createElement("p");
    tip.id = "tip";
    tip.textContent = "附加说明";
    document.body.append(tip);
    render(Harness, { props: { ariaLabel: "备注", ariaDescribedBy: "tip", helperText: "帮助" } });
    const parts = screen.getByLabelText("备注").getAttribute("aria-describedby")!.split(" ");
    expect(parts).toContain("tip");
    expect(parts).toHaveLength(2);
    tip.remove();
  });
});
