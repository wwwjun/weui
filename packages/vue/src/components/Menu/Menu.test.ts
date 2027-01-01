import { render, screen, fireEvent } from "@testing-library/vue";
import { nextTick } from "vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Menu, type MenuEntry } from "./Menu";

// divider 放顶层（group 内不放 divider，与 React 版契约一致）
const items: MenuEntry[] = [
  { type: "group", key: "g1", label: "藏品", children: [
    { key: "all", label: "全部藏品", icon: "file" },
    { key: "mine", label: "我的收藏" },
  ] },
  { type: "divider", key: "d1" },
  { key: "remove", label: "删除藏品", danger: true },
  { key: "settings", label: "设置", children: [
    { key: "profile", label: "个人资料" },
    { key: "logout", label: "退出" },
  ] },
  { key: "about", label: "关于" },
];

describe("Menu", () => {
  it("role=menu；分组标题与分隔线；默认 vertical 模式", () => {
    render(Menu, { props: { items } });
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("ax-menu--vertical");
    expect(menu).toHaveAttribute("aria-orientation", "vertical");
    expect(menu.querySelector(".ax-menu__group-title")).toHaveTextContent("藏品");
    expect(menu.querySelector("[role='separator']")).toBeInTheDocument();
  });

  it("叶子项点击选中：左侧线 + 底色信号 + 触发 select", async () => {
    const onSelect = vi.fn();
    render(Menu, { props: { items, onSelect } });
    await userEvent.click(screen.getByRole("menuitem", { name: "全部藏品" }));
    expect(screen.getByRole("menuitem", { name: "全部藏品" })).toHaveClass("ax-menu__item--selected");
    expect(onSelect).toHaveBeenCalledWith("all");
  });

  it("选中信号三件套不只是颜色：selected 修饰类存在", async () => {
    render(Menu, { props: { items } });
    await userEvent.click(screen.getByRole("menuitem", { name: "关于" }));
    expect(screen.getByRole("menuitem", { name: "关于" })).toHaveClass("ax-menu__item--selected");
    expect(screen.queryByRole("menuitem", { name: "全部藏品" })).not.toHaveClass("ax-menu__item--selected");
  });

  it("vertical 模式子级悬停弹出（≤1 层）", async () => {
    render(Menu, { props: { items } });
    const trigger = screen.getByRole("menuitem", { name: "设置" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent(trigger, new MouseEvent("mouseenter", { bubbles: true }));
    await nextTick();
    // 面板渲染到 body 且包含子级
    const panels = document.querySelectorAll(".ax-menu__panel--sub");
    expect(panels).toHaveLength(1);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("ax-menu__item--parent");
  });

  it("inline 模式子级行内展开，箭头随展开方向切换", async () => {
    render(Menu, { props: { items, mode: "inline" } });
    const trigger = screen.getByRole("menuitem", { name: "设置" });
    expect(trigger).not.toHaveAttribute("aria-haspopup");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    // 行内展开：不出现弹出面板，子级在菜单容器内
    expect(document.querySelectorAll(".ax-menu__panel--sub")).toHaveLength(0);
    expect(screen.getByRole("menuitem", { name: "个人资料" })).toBeInTheDocument();
    expect(trigger.closest(".ax-menu__branch")!.querySelector(".ax-menu__inline")).not.toBeNull();
    // 再次点击收起
    await userEvent.click(trigger);
    expect(screen.queryByRole("menuitem", { name: "个人资料" })).toBeNull();
  });

  it("子级含选中项时父级亮激活态", async () => {
    render(Menu, { props: { items, selectedKey: "profile" } });
    const parent = screen.getByRole("menuitem", { name: "设置" });
    // vertical 模式子级在弹出面板中：悬停打开后可见
    fireEvent(parent, new MouseEvent("mouseenter", { bubbles: true }));
    await nextTick();
    expect(screen.getByRole("menuitem", { name: "个人资料" })).toHaveClass("ax-menu__item--selected");
    expect(parent).toHaveClass("ax-menu__item--active");
  });

  it("danger 项与 disabled 项", async () => {
    const onSelect = vi.fn();
    render(Menu, { props: { items, onSelect } });
    const danger = screen.getByRole("menuitem", { name: "删除藏品" });
    expect(danger).toHaveClass("ax-menu__item--danger");
    // disabled 项
    render(Menu, { props: { items: [{ key: "x", label: "禁用", disabled: true }, ...items], onSelect } });
    const disabled = screen.getAllByRole("menuitem", { name: "禁用" })[0];
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalledWith("x");
  });

  it("compact 修饰类；horizontal 模式 aria-orientation", () => {
    const { unmount } = render(Menu, { props: { items, compact: true } });
    expect(screen.getByRole("menu")).toHaveClass("ax-menu--compact");
    unmount();
    render(Menu, { props: { items, mode: "horizontal" } });
    expect(screen.getByRole("menu")).toHaveClass("ax-menu--horizontal");
    expect(screen.getByRole("menu")).toHaveAttribute("aria-orientation", "horizontal");
  });
});

describe("Menu 键盘", () => {
  it("键盘：上下键在可见项间移动（跳过 disabled）、roving tabindex 单停靠点、Enter/Space 激活", async () => {
    const onSelect = vi.fn();
    const flat: MenuEntry[] = [
      { key: "a", label: "第一" },
      { key: "b", label: "禁用", disabled: true },
      { key: "c", label: "第三" },
    ];
    render(Menu, { props: { items: flat, onSelect } });
    const first = screen.getByRole("menuitem", { name: "第一" });
    const third = screen.getByRole("menuitem", { name: "第三" });
    // roving tabindex：初始只有第一项可 Tab
    expect(first).toHaveAttribute("tabindex", "0");
    expect(third).toHaveAttribute("tabindex", "-1");
    first.focus();
    // ↓ 跳过 disabled 到「第三」
    await fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    await nextTick();
    expect(document.activeElement).toBe(third);
    expect(third).toHaveAttribute("tabindex", "0");
    expect(first).toHaveAttribute("tabindex", "-1");
    // Enter 激活
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith("c");
    // Space 激活
    await userEvent.keyboard(" ");
    expect(onSelect).toHaveBeenLastCalledWith("c");
  });
});
