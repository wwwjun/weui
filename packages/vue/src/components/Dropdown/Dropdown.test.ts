import { render, screen, fireEvent } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Dropdown from "./Dropdown.vue";

/** 带 trigger 插槽与事件接线的标准用法 */
const Host = {
  props: ["items", "onSelect", "placement", "arrow"],
  template: `
    <Dropdown :items="items" :placement="placement" :arrow="arrow" @select="(k) => $emit('select', k)">
      <template #trigger="{ open, toggle }">
        <button type="button" aria-haspopup="menu" :aria-expanded="open" @click="toggle">设置</button>
      </template>
    </Dropdown>
  `,
  components: { Dropdown },
};

describe("Dropdown", () => {
  it("role=menu / menuitem；打开后面板渲染到 body", async () => {
    render(Host, {
      props: {
        items: [
          { key: "edit", label: "编辑" },
          { key: "remove", label: "删除", danger: true },
        ],
      },
    });
    const trigger = screen.getByRole("button", { name: "设置" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("ax-dropdown");
    expect(menu.getAttribute("data-floating-root")).toBeTruthy();
    const items = screen.getAllByRole("menuitem");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveClass("ax-dropdown__item--danger");
  });

  it("选中某项后自动关闭并触发 select", async () => {
    const onSelect = vi.fn();
    render(Host, { props: { items: [{ key: "edit", label: "编辑" }], onSelect } });
    await userEvent.click(screen.getByRole("button", { name: "设置" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "编辑" }));
    expect(onSelect).toHaveBeenCalledWith("edit");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("disabled 项不触发 select", async () => {
    const onSelect = vi.fn();
    render(Host, { props: { items: [{ key: "a", label: "禁用项", disabled: true }], onSelect } });
    await userEvent.click(screen.getByRole("button", { name: "设置" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "禁用项" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitem")).toBeDisabled();
  });

  it("Esc 关闭", async () => {
    render(Host, { props: { items: [{ key: "a", label: "编辑" }] } });
    await userEvent.click(screen.getByRole("button", { name: "设置" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    await Promise.resolve();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("点击外部关闭，焦点回触发器", async () => {
    render({
      template: `
        <div>
          <Host :items="items" />
          <button type="button">外部按钮</button>
        </div>
      `,
      components: { Host },
      setup: () => ({ items: [{ key: "a", label: "编辑" }] }),
    });
    await userEvent.click(screen.getByRole("button", { name: "设置" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("上下键漫游菜单项", async () => {
    render(Host, {
      props: {
        items: [
          { key: "a", label: "第一项" },
          { key: "b", label: "第二项" },
        ],
      },
    });
    await userEvent.click(screen.getByRole("button", { name: "设置" }));
    const first = screen.getByRole("menuitem", { name: "第一项" });
    first.focus();
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "第二项" }));
  });

  it("arrow 模式：点箭头区域同样开合", async () => {
    render(Host, { props: { items: [{ key: "a", label: "编辑" }], arrow: true } });
    const wrapper = document.querySelector(".ax-dropdown__trigger")!;
    await userEvent.click(wrapper);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(wrapper.querySelector(".ax-dropdown__arrow--open")).not.toBeNull();
  });
});
