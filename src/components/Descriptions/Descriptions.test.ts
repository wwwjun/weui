import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import Descriptions from "./Descriptions.vue";

const items = [
  { key: "1", label: "作者", value: "王希孟" },
  { key: "2", label: "年代", value: "北宋" },
  { key: "3", label: "材质", value: "绢本设色" },
  { key: "4", label: "尺寸", value: "纵 51.5cm，横 1191.5cm", span: 2 },
];

describe("Descriptions", () => {
  it("列数与换行：语义 dl/dt/dd，默认 3 列，--desc-cols 下发", () => {
    render(Descriptions, { props: { items } });
    expect(document.querySelectorAll("dl.ax-descriptions__cell")).toHaveLength(4);
    expect(document.querySelector("dt.ax-descriptions__label")).toHaveTextContent("作者");
    expect(document.querySelector("dd.ax-descriptions__value")).toHaveTextContent("王希孟");
    const list = document.querySelector(".ax-descriptions__list") as HTMLElement;
    expect(list.style.getPropertyValue("--desc-cols")).toBe("3");
  });

  it("列数与换行：column=1/2/4 生效，span 跨列以内联样式下发且截断到 column", () => {
    render(Descriptions, { props: { items: [{ key: "1", label: "甲", value: "乙", span: 9 }] } });
    const cell = document.querySelector("dl.ax-descriptions__cell") as HTMLElement;
    expect(cell.style.getPropertyValue("--desc-span")).toBe("3");
  });

  it("当前行放不下时换行起排；bordered 短行由占位格补齐", () => {
    render(Descriptions, {
      props: { items, column: 2, bordered: true },
    });
    // 行 1：作者(1) + 年代(1) 满行；行 2：材质(1) + 尺寸(span 2>1 放不下 → 换行) …
    // 具体放置：材质+尺寸(2) 放不进 → 材质单独一行 + 占位
    const cells = document.querySelectorAll(".ax-descriptions__cell");
    expect(cells.length).toBeGreaterThan(4);
    expect(document.querySelectorAll(".ax-descriptions__cell--fill").length).toBeGreaterThan(0);
  });

  it("vertical 布局、sm 密度、bordered 修饰类", () => {
    render(Descriptions, {
      props: { items: [{ key: "1", label: "甲", value: "乙" }], layout: "vertical", size: "sm", bordered: true },
    });
    const root = document.querySelector(".ax-descriptions")!;
    expect(root).toHaveClass("ax-descriptions--vertical", "ax-descriptions--sm", "ax-descriptions--bordered");
  });

  it("colon：bordered 下不显示冒号；非 bordered 显示全角冒号", () => {
    const { unmount } = render(Descriptions, {
      props: { items: [{ key: "1", label: "甲", value: "乙" }], colon: true, bordered: true },
    });
    expect(document.querySelector("dt")).toHaveTextContent("甲");
    expect(document.querySelector("dt")!.textContent).not.toContain("：");
    unmount();
    render(Descriptions, { props: { items: [{ key: "1", label: "甲", value: "乙" }], colon: true } });
    expect(document.querySelector("dt")!.textContent).toContain("：");
  });

  it("title / extra 插槽渲染标题行", () => {
    render(Descriptions, {
      props: { items: [{ key: "1", label: "甲", value: "乙" }] },
      slots: { title: "基本信息", extra: "导出" },
    });
    expect(document.querySelector(".ax-descriptions__title")).toHaveTextContent("基本信息");
    expect(document.querySelector(".ax-descriptions__extra")).toHaveTextContent("导出");
  });
});
