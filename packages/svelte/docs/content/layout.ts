import type { DocEntry } from "../types";
import SpaceDemos from "../demos/space.svelte";
import GridDemos from "../demos/grid.svelte";
import LayoutDemos from "../demos/layout.svelte";

export const layoutDocs: Record<string, DocEntry> = {
  space: {
    id: "space",
    title: "Space",
    subtitle: "间距",
    description: "以间距阶梯或自定义数值统一排布相邻元素；包装层 display: contents，可参与父级 flex gap。",
    demos: SpaceDemos,
    api: [
      {
        section: "SpaceProps",
        rows: [
          { name: "size", type: '"2xs"…"xl" | number | [number, number]', default: '"sm"', description: "间距阶梯（space token）；或像素数、[水平, 垂直] 像素元组" },
          { name: "direction", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "排列方向" },
          { name: "wrap", type: "boolean", default: "false", description: "允许换行（仅水平方向有意义）" },
          { name: "align", type: '"start" | "center" | "end" | "baseline"', default: '"center"', description: "交叉轴对齐" },
          { name: "split", type: "Snippet", description: "相邻子项之间插入的分隔内容（snippet）" },
        ],
      },
    ],
  },
  grid: {
    id: "grid",
    title: "Grid",
    subtitle: "栅格（Row / Col）",
    description: "12 列栅格：gutter 阶梯或像素值控制间距；Col 支持 offset 偏移与 xs/sm/md/lg 响应式跨列。",
    demos: GridDemos,
    api: [
      {
        section: "RowProps",
        rows: [
          { name: "gutter", type: '"xs"…"xl" | number | [number, number]', default: '"md"', description: "间距：阶梯、像素数或 [水平, 垂直] 像素元组" },
        ],
      },
      {
        section: "ColProps",
        rows: [
          { name: "span", type: "1–12", default: "12", description: "占列数，默认整行" },
          { name: "offset", type: "0–11", default: "0", description: "左侧空出的列数" },
          { name: "xs / sm / md / lg", type: "1–12", description: "<576 / ≥576 / ≥768 / ≥992 断点下的跨列数；未设置的断点窄屏堆叠为 12" },
        ],
      },
    ],
  },
  layout: {
    id: "layout",
    title: "Layout",
    subtitle: "页面布局",
    description: "Header / Sider / Content / Footer 四个分区；子级含 Sider 时自动切换为横向骨架。",
    demos: LayoutDemos,
    api: [
      {
        section: "LayoutProps",
        rows: [
          { name: "hasSider", type: "boolean", description: "含侧栏时切换为横向骨架；缺省时自动检测子级中的 LayoutSider（context 上报）" },
          { name: "style", type: "string", description: "根元素行内样式（Svelte 版 style 为字符串）" },
        ],
      },
      {
        section: "Layout 分区组件",
        rows: [
          { name: "LayoutHeader", type: "LayoutPartProps", description: "页头" },
          { name: "LayoutSider", type: "SiderProps", description: "侧栏；width 定宽（px），默认由内容撑开" },
          { name: "LayoutContent", type: "LayoutPartProps", description: "内容区，自动撑满剩余高度" },
          { name: "LayoutFooter", type: "LayoutPartProps", description: "页脚，保持内容高度" },
        ],
      },
    ],
  },
};
