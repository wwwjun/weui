import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Accordion from "./Accordion.vue";

const items = [
  { key: "a", title: "材质", content: "绢本设色" },
  { key: "b", title: "尺寸", content: "纵 51.3cm" },
  { key: "c", title: "题跋", content: "后纸有跋", disabled: true },
];

describe("Accordion", () => {
  it("默认全部收起；面板以 aria-controls / aria-labelledby 关联", () => {
    render(Accordion, { props: { items } });
    const regions = document.querySelectorAll("[role='region']");
    expect(regions).toHaveLength(3);
    for (const region of regions) expect(region).toHaveAttribute("hidden");
    const trigger = screen.getByRole("button", { name: /材质/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.getAttribute("aria-controls")).toBeTruthy();
    expect(document.getElementById(trigger.getAttribute("aria-controls")!)).toBeInTheDocument();
  });

  it("单开语义：展开一项收起另一项", async () => {
    render(Accordion, { props: { items } });
    await userEvent.click(screen.getByRole("button", { name: /材质/ }));
    const first = screen.getByRole("button", { name: /材质/ });
    expect(first).toHaveAttribute("aria-expanded", "true");
    const region = document.getElementById(first.getAttribute("aria-controls")!)!;
    expect(region).not.toHaveAttribute("hidden");
    // 展开另一项，第一项收起
    await userEvent.click(screen.getByRole("button", { name: /尺寸/ }));
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: /尺寸/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("再次点击收起（受控传 null 编程收起）", async () => {
    const onToggle = vi.fn();
    render(Accordion, { props: { items, onToggle } });
    const trigger = screen.getByRole("button", { name: /材质/ });
    await userEvent.click(trigger);
    expect(onToggle).toHaveBeenLastCalledWith("a");
    await userEvent.click(trigger);
    expect(onToggle).toHaveBeenLastCalledWith(null);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("disabled 项不可展开", async () => {
    render(Accordion, { props: { items } });
    const disabled = screen.getByRole("button", { name: /题跋/ });
    expect(disabled).toBeDisabled();
    expect(disabled.closest(".ax-accordion__item")).toHaveClass("is-disabled");
  });

  it("defaultOpenKey 指定初始展开；is-open 修饰类", () => {
    render(Accordion, { props: { items, defaultOpenKey: "b" } });
    const open = screen.getByRole("button", { name: /尺寸/ });
    expect(open).toHaveAttribute("aria-expanded", "true");
    expect(open.closest(".ax-accordion__item")).toHaveClass("is-open");
  });
});
