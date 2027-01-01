import { describe, expect, it, vi } from "vitest";
import { RovingFocus } from "./_roving";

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

describe("RovingFocus", () => {
  it("↓ ↓ 循环回第一项，↑ 回到末项，Home / End 到首尾；焦点与选中同步", () => {
    const { roving, press, option, container, active } = setup();
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();

    press("ArrowDown");
    expect(option("香蕉")).toHaveFocus();
    expect(option("香蕉")).toHaveAttribute("aria-selected", "true");
    expect(active.current).toBe(1);

    press("ArrowDown");
    press("ArrowDown");
    press("ArrowDown");
    expect(option("苹果")).toHaveFocus();

    press("ArrowUp");
    expect(option("Durian")).toHaveFocus();

    press("End");
    expect(option("Durian")).toHaveFocus();
    press("Home");
    expect(option("苹果")).toHaveFocus();
    container.remove();
  });

  it("竖排时左右键不漫游", () => {
    const { roving, press, option, container } = setup("vertical");
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();
    press("ArrowRight");
    expect(option("苹果")).toHaveFocus();
    container.remove();
  });

  it("横向排列时只响应左右键", () => {
    const { roving, press, option, container } = setup("horizontal");
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    option("苹果").focus();
    press("ArrowDown");
    expect(option("苹果")).toHaveFocus();
    press("ArrowRight");
    expect(option("香蕉")).toHaveFocus();
    container.remove();
  });

  it("首字母跳转；800ms 内的连续输入按前缀匹配，间隔更久则重新开始", () => {
    const { roving, press, option, container } = setup();
    container.addEventListener("keydown", (e) => roving.keydown(e, container));
    // 用可控时钟驱动「连续输入」的时间窗，不依赖真实等待
    let now = 1_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    try {
      option("苹果").focus();

      press("d");
      expect(option("Durian")).toHaveFocus();

      // 紧接着输入 u：前缀变为 du，仍匹配 Durian
      now += 100;
      press("u");
      expect(option("Durian")).toHaveFocus();

      // 超过时间窗后再输入：前缀重新开始
      now += 900;
      press("樱");
      expect(option("樱桃")).toHaveFocus();
    } finally {
      clock.mockRestore();
      container.remove();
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
    const button = (name: string) =>
      Array.from(container.querySelectorAll("button")).find((el) => el.textContent === name)!;
    container.addEventListener("keydown", (e) => roving.keydown(e, container));

    button("甲").focus();
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );
    expect(button("丙")).toHaveFocus();
    container.remove();
  });
});
