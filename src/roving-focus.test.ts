import { afterEach, describe, expect, it, vi } from "vitest";
import { RovingFocus } from "./roving-focus";

/** 4 项纵向 listbox（可指定方向），返回容器与按名取项的工具 */
function setup(orientation: "horizontal" | "vertical" | "both" = "vertical") {
  const container = document.createElement("div");
  container.setAttribute("role", "listbox");
  container.setAttribute("aria-label", "水果");
  const items = ["苹果", "香蕉", "樱桃", "Durian"];
  for (let i = 0; i < items.length; i++) {
    const item = document.createElement("div");
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(i === 0));
    item.tabIndex = i === 0 ? 0 : -1;
    item.textContent = items[i]!;
    container.append(item);
  }
  document.body.append(container);

  const active = { current: 0 };
  const roving = new RovingFocus({
    itemSelector: "[role=option]",
    orientation,
    typeahead: true,
    onMove: (index, item) => {
      active.current = index;
      for (let i = 0; i < container.children.length; i++) {
        const el = container.children[i] as HTMLElement;
        el.tabIndex = el === item ? 0 : -1;
        el.setAttribute("aria-selected", String(el === item));
      }
    },
  });

  const press = (key: string) => {
    (document.activeElement ?? container).dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
  };
  const option = (name: string) =>
    Array.from(container.querySelectorAll<HTMLElement>("[role=option]")).find((el) => el.textContent === name)!;

  return { container, roving, press, option, active };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("RovingFocus", () => {
  it("↓ ↓ 循环回第一项，↑ 回到末项，Home / End 到首尾；焦点与选中同步", () => {
    const { roving, press, option, container, active } = setup();
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();

    press("ArrowDown");
    expect(document.activeElement).toBe(option("香蕉"));
    expect(option("香蕉").getAttribute("aria-selected")).toBe("true");
    expect(active.current).toBe(1);

    press("ArrowDown");
    press("ArrowDown");
    press("ArrowDown");
    expect(document.activeElement).toBe(option("苹果"));

    press("ArrowUp");
    expect(document.activeElement).toBe(option("Durian"));

    press("End");
    expect(document.activeElement).toBe(option("Durian"));
    press("Home");
    expect(document.activeElement).toBe(option("苹果"));
  });

  it("竖排时左右键不漫游", () => {
    const { roving, press, option, container } = setup("vertical");
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();
    press("ArrowRight");
    expect(document.activeElement).toBe(option("苹果"));
  });

  it("横向排列时只响应左右键", () => {
    const { roving, press, option, container } = setup("horizontal");
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();
    press("ArrowDown");
    expect(document.activeElement).toBe(option("苹果"));
    press("ArrowRight");
    expect(document.activeElement).toBe(option("香蕉"));
  });

  it("首字母跳转；800ms 内的连续输入按前缀匹配，间隔更久则重新开始", () => {
    const { roving, press, option, container } = setup();
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    let now = 1_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    try {
      option("苹果").focus();

      press("d");
      expect(document.activeElement).toBe(option("Durian"));

      now += 100;
      press("u");
      expect(document.activeElement).toBe(option("Durian"));

      now += 900;
      press("樱");
      expect(document.activeElement).toBe(option("樱桃"));
    } finally {
      clock.mockRestore();
    }
  });

  it("禁用项不参与漫游", () => {
    const container = document.createElement("div");
    for (const [name, disabled] of [
      ["甲", false],
      ["乙", true],
      ["丙", false],
    ] as const) {
      const item = document.createElement("button");
      item.textContent = name;
      if (disabled) item.disabled = true;
      container.append(item);
    }
    document.body.append(container);
    const roving = new RovingFocus({ itemSelector: "button", orientation: "vertical" });
    const button = (name: string) => Array.from(container.querySelectorAll("button")).find((el) => el.textContent === name)!;
    container.addEventListener("keydown", (e) => roving.keydown(e, container));

    button("甲").focus();
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(button("丙"));
  });

  it("替换 options 后按新配置处理（React 侧每次渲染同步回调）", () => {
    const { roving, option, container } = setup();
    const moves: number[] = [];
    roving.options = { itemSelector: "[role=option]", orientation: "vertical", onMove: (i) => moves.push(i) };
    option("苹果").focus();
    roving.keydown(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
      container,
    );
    expect(document.activeElement).toBe(option("Durian"));
    expect(moves).toEqual([3]);
  });
});
