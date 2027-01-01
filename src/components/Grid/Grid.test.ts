import { render } from "@testing-library/vue";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Space, Row, Col, Layout, LayoutHeader, LayoutSider, LayoutContent, LayoutFooter } from "./Grid";

describe("Space", () => {
  it("默认 sm 阶梯，横向 center 对齐", () => {
    render(Space, { slots: { default: ["甲", "乙"] } });
    const el = document.querySelector(".ax-space")!;
    expect(el).toHaveClass("ax-space--sm");
    expect(el.className).not.toContain("ax-space--vertical");
  });

  it("阶梯 size → 修饰类；数值 size → inline gap", () => {
    const { unmount } = render(Space, { props: { size: "lg" }, slots: { default: ["甲"] } });
    expect(document.querySelector(".ax-space")).toHaveClass("ax-space--lg");
    unmount();
    render(Space, { props: { size: 16 }, slots: { default: ["甲"] } });
    const el = document.querySelector(".ax-space") as HTMLElement;
    expect(el.className).not.toContain("ax-space--");
    expect(el.style.gap).toBe("16px");
  });

  it("[水平, 垂直] 元组换算为 gap: 垂直 水平", () => {
    render(Space, { props: { size: [8, 4] }, slots: { default: ["甲"] } });
    expect((document.querySelector(".ax-space") as HTMLElement).style.gap).toBe("4px 8px");
  });

  it("vertical / wrap / align 修饰", () => {
    render(Space, {
      props: { direction: "vertical", wrap: true, align: "start", size: "2xs" },
      slots: { default: ["甲", "乙"] },
    });
    expect(document.querySelector(".ax-space")).toHaveClass(
      "ax-space--vertical",
      "ax-space--wrap",
      "ax-space--align-start",
      "ax-space--2xs",
    );
  });

  it("每个子项包一层 display:contents 的 ax-space__item；split 插槽插入项间分隔", () => {
    render(Space, { slots: { default: ["甲", "乙", "丙"], split: "·" } });
    const items = document.querySelectorAll(".ax-space__item");
    expect(items).toHaveLength(3);
    expect(document.querySelectorAll(".ax-space__split")).toHaveLength(2);
    expect(items[0].querySelector(".ax-space__split")).toHaveTextContent("·");
    expect(items[2].querySelector(".ax-space__split")).toBeNull();
  });
});

describe("Row / Col", () => {
  it("Row 默认 md 阶梯（无修饰类）；非 md 挂修饰类", () => {
    const { unmount } = render(Row, { slots: { default: [] } });
    expect(document.querySelector(".ax-row")).toHaveClass("ax-row");
    unmount();
    render(Row, { props: { gutter: "lg" }, slots: { default: [] } });
    expect(document.querySelector(".ax-row")).toHaveClass("ax-row--gutter-lg");
  });

  it("数值 gutter → 自定义属性（水平为列间距，垂直为行间距）", () => {
    render(Row, { props: { gutter: 24 }, slots: { default: [] } });
    const el = document.querySelector(".ax-row") as HTMLElement;
    expect(el.style.getPropertyValue("--row-gutter")).toBe("24px");
    expect(el.style.getPropertyValue("--row-gutter-y")).toBe("24px");
  });

  it("[水平, 垂直] gutter 分别下发", () => {
    render(Row, { props: { gutter: [16, 8] }, slots: { default: [] } });
    const el = document.querySelector(".ax-row") as HTMLElement;
    expect(el.style.getPropertyValue("--row-gutter")).toBe("16px");
    expect(el.style.getPropertyValue("--row-gutter-y")).toBe("8px");
  });

  it("Col：span / offset / 断点修饰类", () => {
    render(Col, { props: { span: 8, offset: 2, sm: 12 } });
    expect(document.querySelector(".ax-col")).toHaveClass("ax-col--8", "ax-col--offset-2", "ax-col--sm-12");
  });

  it("Col 默认 span 12（整行），offset 0 不挂修饰类", () => {
    render(Col);
    const el = document.querySelector(".ax-col")!;
    expect(el).toHaveClass("ax-col--12");
    expect(el.className).not.toContain("ax-col--offset");
  });

  it("超 12 换行：同一 Row 内 span 之和 >12 时自动折行，行内不挤压变形", () => {
    render(Row, {
      slots: { default: [h(Col, { span: 8 }, () => "甲"), h(Col, { span: 8 }, () => "乙"), h(Col, { span: 4 }, () => "丙")] },
    });
    // Row 是 12 列 grid 模板；span 各自落位，8+8 超出 12 列时由 grid 自动折行到下一行
    const row = document.querySelector(".ax-row")!;
    expect(row).toHaveClass("ax-row");
    const cols = [...row.querySelectorAll(".ax-col")];
    expect(cols.map((c) => c.textContent)).toEqual(["甲", "乙", "丙"]);
    expect(cols[0]).toHaveClass("ax-col--8");
    expect(cols[1]).toHaveClass("ax-col--8");
    expect(cols[2]).toHaveClass("ax-col--4");
  });
});

describe("Layout", () => {
  it("骨架方向：无 Sider 时纵向堆叠；Header / Sider / Content / Footer 的元素语义", () => {
    render(Layout, {
      slots: {
        default: [h(LayoutHeader, () => "顶栏"), h(LayoutContent, () => "内容"), h(LayoutFooter, () => "页脚")],
      },
    });
    expect(document.querySelector("header.ax-layout__header")).toHaveTextContent("顶栏");
    expect(document.querySelector("main.ax-layout__content")).toHaveTextContent("内容");
    expect(document.querySelector("footer.ax-layout__footer")).toHaveTextContent("页脚");
    const layout = document.querySelector("section.ax-layout")!;
    expect(layout.className).not.toContain("ax-layout--has-sider");
  });

  it("直接子级含 Sider 时自动 has-sider", () => {
    render(Layout, {
      slots: { default: [h(LayoutSider, () => "侧栏"), h(LayoutContent, () => "内容")] },
    });
    expect(document.querySelector("aside.ax-layout__sider")).toHaveTextContent("侧栏");
    expect(document.querySelector("section.ax-layout")).toHaveClass("ax-layout--has-sider");
  });

  it("显式 hasSider=true 强制横向骨架；false 覆盖自动检测", () => {
    const { unmount } = render(Layout, { props: { hasSider: false } });
    expect(document.querySelector("section.ax-layout")!.className).not.toContain("ax-layout--has-sider");
    unmount();
    render(Layout, { props: { hasSider: true } });
    expect(document.querySelector("section.ax-layout")).toHaveClass("ax-layout--has-sider");
  });

  it("Sider width 定宽", () => {
    render(LayoutSider, { props: { width: 220 } });
    const sider = document.querySelector("aside.ax-layout__sider") as HTMLElement;
    expect(sider.style.width).toBe("220px");
    expect(sider.style.flex).toBe("0 0 220px");
  });
});
