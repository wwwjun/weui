import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import SpaceHarness from "./Space.test.harness.svelte";
import RowColHarness from "./RowCol.test.harness.svelte";
import LayoutHarness from "./Layout.test.harness.svelte";

describe("Space", () => {
  it("默认水平、sm 间距；size 阶梯映射到对应类", () => {
    render(SpaceHarness, { props: { items: ["甲", "乙"] } });
    const d = screen.getByText("甲").closest(".ax-space")!;
    expect(d).toHaveClass("ax-space", "ax-space--sm");

    render(SpaceHarness, { props: { items: ["丙"], size: "xs" } });
    expect(screen.getByText("丙").closest(".ax-space")).toHaveClass("ax-space--xs");
    render(SpaceHarness, { props: { items: ["丁"], size: "lg" } });
    expect(screen.getByText("丁").closest(".ax-space")).toHaveClass("ax-space--lg");
  });

  it("direction vertical 时加纵向类", () => {
    render(SpaceHarness, { props: { items: ["上", "下"], direction: "vertical" } });
    expect(screen.getByText("上").closest(".ax-space")).toHaveClass("ax-space--vertical");
  });

  it("wrap 时加换行类", () => {
    render(SpaceHarness, { props: { items: ["换行容器"], wrap: true } });
    expect(screen.getByText("换行容器").closest(".ax-space")).toHaveClass("ax-space--wrap");
  });

  it("split 时相邻子项之间插入分隔内容", () => {
    render(SpaceHarness, { props: { items: ["甲", "乙", "丙"], withSplit: true } });
    const splits = document.querySelectorAll(".ax-space__split");
    expect(splits.length).toBe(2);
    // 分隔内容对辅助技术隐藏，间距不靠空 div
    expect(splits[0]).toHaveAttribute("aria-hidden", "true");
    expect(splits[0]!.previousElementSibling).toHaveTextContent("甲");
    expect(splits[1]!.previousElementSibling).toHaveTextContent("乙");
    // 分隔符只出现在相邻子项之间：首项之前、末项之后没有
    expect(document.querySelectorAll(".ax-space__item")[0]!.firstElementChild).toHaveTextContent("甲");
    expect(screen.getByText("丙").parentElement!.querySelector(".ax-space__split")).toBeNull();
  });

  it("align 非 center 时映射对齐类", () => {
    render(SpaceHarness, { props: { items: ["基线"], align: "baseline" } });
    expect(screen.getByText("基线").closest(".ax-space")).toHaveClass("ax-space--align-baseline");
    render(SpaceHarness, { props: { items: ["顶对齐"], align: "start" } });
    expect(screen.getByText("顶对齐").closest(".ax-space")).toHaveClass("ax-space--align-start");
    render(SpaceHarness, { props: { items: ["底对齐"], align: "end" } });
    expect(screen.getByText("底对齐").closest(".ax-space")).toHaveClass("ax-space--align-end");
    // 默认 center 不加对齐类
    render(SpaceHarness, { props: { items: ["默认"] } });
    expect(screen.getByText("默认").closest(".ax-space")!.className).not.toContain("ax-space--align");
  });

  it("size 支持数值与 [水平, 垂直] 元组，走 inline gap", () => {
    render(SpaceHarness, { props: { items: ["数值"], size: 24 } });
    render(SpaceHarness, { props: { items: ["元组"], size: [16, 8] } });
    render(SpaceHarness, { props: { items: ["阶梯"], size: "md" } });
    const spaces = document.querySelectorAll(".ax-space");
    const [numeric, tuple, stepped] = [
      screen.getByText("数值").closest(".ax-space")!,
      screen.getByText("元组").closest(".ax-space")!,
      screen.getByText("阶梯").closest(".ax-space")!,
    ];
    expect(numeric).not.toHaveClass("ax-space--md");
    expect((numeric as HTMLElement).style.gap).toBe("24px");
    expect((tuple as HTMLElement).style.gap).toBe("8px 16px");
    // 阶梯仍走类，不写 inline
    expect(stepped).toHaveClass("ax-space--md");
    expect((stepped as HTMLElement).style.gap).toBe("");
    void spaces;
  });
});

describe("Row / Col", () => {
  it("Col 默认 span 12，span 映射到对应类", () => {
    render(RowColHarness, { props: { cols: [{ text: "整行" }, { text: "四列", span: 4 }] } });
    expect(screen.getByText("整行")).toHaveClass("ax-col", "ax-col--12");
    expect(screen.getByText("四列")).toHaveClass("ax-col--4");
  });

  it("Row 默认 gutter md 不加修饰类，其他阶梯映射到对应类", () => {
    render(RowColHarness, { props: { cols: [{ text: "a" }], gutter: "xs" } });
    expect(document.querySelector(".ax-row")).toHaveClass("ax-row--gutter-xs");
    render(RowColHarness, { props: { cols: [{ text: "b" }], gutter: "lg" } });
    expect(screen.getByText("b").closest(".ax-row")).toHaveClass("ax-row--gutter-lg");
    render(RowColHarness, { props: { cols: [{ text: "默认" }] } });
    expect(screen.getByText("默认").closest(".ax-row")!.className).not.toContain("ax-row--gutter");
  });

  it("gutter 支持数值与 [水平, 垂直] 元组，走自定义属性", () => {
    render(RowColHarness, { props: { cols: [{ text: "数值" }], gutter: 24 } });
    render(RowColHarness, { props: { cols: [{ text: "元组" }], gutter: [16, 8] } });
    render(RowColHarness, { props: { cols: [{ text: "阶梯" }], gutter: "md" } });
    const numeric = screen.getByText("数值").closest(".ax-row")! as HTMLElement;
    const tuple = screen.getByText("元组").closest(".ax-row")! as HTMLElement;
    const stepped = screen.getByText("阶梯").closest(".ax-row")! as HTMLElement;
    expect(numeric.className).not.toContain("ax-row--gutter");
    expect(numeric.style.getPropertyValue("--row-gutter")).toBe("24px");
    expect(numeric.style.getPropertyValue("--row-gutter-y")).toBe("24px");
    expect(tuple.style.getPropertyValue("--row-gutter")).toBe("16px");
    expect(tuple.style.getPropertyValue("--row-gutter-y")).toBe("8px");
    expect(stepped.className).not.toContain("ax-row--gutter");
    expect(stepped.style.getPropertyValue("--row-gutter")).toBe("");
  });

  it("Col offset 映射到偏移类，offset 0 不加类", () => {
    render(RowColHarness, {
      props: { cols: [{ text: "偏移", span: 4, offset: 4 }, { text: "无偏移", span: 4 }] },
    });
    expect(screen.getByText("偏移")).toHaveClass("ax-col--4", "ax-col--offset-4");
    expect(screen.getByText("无偏移").className).not.toContain("ax-col--offset");
  });

  it("Col xs/sm/md/lg 响应式跨列映射到断点类", () => {
    render(RowColHarness, {
      props: {
        cols: [{ text: "响应", xs: 12, sm: 6, md: 4, lg: 3 }, { text: "普通", span: 6 }],
      },
    });
    const col = screen.getByText("响应");
    expect(col).toHaveClass("ax-col--xs-12", "ax-col--sm-6", "ax-col--md-4", "ax-col--lg-3");
    expect(screen.getByText("普通").className).not.toContain("ax-col--xs");
  });
});

describe("Layout", () => {
  it("渲染 section 骨架，Header / Sider / Content / Footer 使用语义标签", () => {
    render(LayoutHarness, { props: { header: true, sider: true, content: true, footer: true } });
    const root = screen.getByText("内容").closest(".ax-layout")!;
    expect(root.tagName.toLowerCase()).toBe("section");
    expect(root).toHaveClass("ax-layout");
    expect(screen.getByText("页头").tagName.toLowerCase()).toBe("header");
    expect(screen.getByText("页头")).toHaveClass("ax-layout__header");
    expect(screen.getByText("侧栏").tagName.toLowerCase()).toBe("aside");
    expect(screen.getByText("侧栏")).toHaveClass("ax-layout__sider");
    expect(screen.getByText("内容").tagName.toLowerCase()).toBe("main");
    expect(screen.getByText("内容")).toHaveClass("ax-layout__content");
    expect(screen.getByText("页脚").tagName.toLowerCase()).toBe("footer");
    expect(screen.getByText("页脚")).toHaveClass("ax-layout__footer");
  });

  it("骨架方向：子级含 Sider 时自动切换为横向骨架（Content 在右）", () => {
    render(LayoutHarness, { props: { sider: true, content: true } });
    expect(screen.getByText("内容").closest(".ax-layout")).toHaveClass("ax-layout--has-sider");
    // 横向骨架：Sider 在 Content 之前（视觉上 Content 在右）
    const root = screen.getByText("内容").closest(".ax-layout")!;
    const children = [...root.children];
    expect(children.findIndex((n) => n.tagName.toLowerCase() === "aside")).toBeLessThan(
      children.findIndex((n) => n.tagName.toLowerCase() === "main"),
    );
  });

  it("骨架方向：无 Sider 时纵向堆叠（不加横向骨架类）；hasSider 显式覆盖", () => {
    render(LayoutHarness, { props: { content: true } });
    expect(screen.getByText("纯内容").closest(".ax-layout")).not.toHaveClass("ax-layout--has-sider");

    render(LayoutHarness, { props: { sider: true, content: true, hasSider: false } });
    expect(screen.getByText("内容").closest(".ax-layout")).not.toHaveClass("ax-layout--has-sider");
  });

  it("Sider width 定宽：flex-basis 与 width 下发", () => {
    render(LayoutHarness, { props: { sider: true, content: true, siderWidth: 220 } });
    const siderEl = screen.getByText("侧栏") as HTMLElement;
    expect(siderEl.style.flex).toBe("0 0 220px");
    expect(siderEl.style.width).toBe("220px");
    // 无 width 时不写 inline
    render(LayoutHarness, { props: { sider: true, content: false } });
    const siders = document.querySelectorAll<HTMLElement>(".ax-layout__sider");
    expect(siders[siders.length - 1]!.style.flex).toBe("");
  });
});
