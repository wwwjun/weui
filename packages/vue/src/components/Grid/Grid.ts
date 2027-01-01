/**
 * Grid 家族：Space / Row / Col / Layout（Header / Sider / Content / Footer）。
 * 用渲染函数实现：Space 需要扁平化插槽 vnode 并逐项包一层，Layout 需要检测子级中的 Sider 组件。
 */
import {
  Comment,
  Fragment,
  type CSSProperties,
  type VNode,
  defineComponent,
  h,
  type PropType,
} from "vue";
import { cx } from "../../utils";

/** 扁平化插槽 vnode：跳过注释节点，展开 Fragment，过滤空值 */
function flattenSlots(nodes: readonly VNode[], out: VNode[] = []): VNode[] {
  for (const node of nodes) {
    if (node === null || typeof node !== "object") continue;
    if (node.type === Comment) continue;
    if (node.type === Fragment && Array.isArray(node.children)) {
      flattenSlots(node.children as VNode[], out);
      continue;
    }
    out.push(node);
  }
  return out;
}

export type SpaceSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
export type SpaceDirection = "horizontal" | "vertical";
export type SpaceAlign = "start" | "center" | "end" | "baseline";

/** Space · 间距容器：用 gap 表达间距，不用空 div；阶梯取 space token，数值走 inline style */
export const Space = defineComponent({
  name: "Space",
  props: {
    /** 间距：阶梯取 space token（默认 sm）；或像素数、[水平, 垂直] 像素元组 */
    size: { type: [String, Number, Array] as PropType<SpaceSize | number | [number, number]>, default: "sm" },
    /** 排列方向，默认水平 */
    direction: { type: String as PropType<SpaceDirection>, default: "horizontal" },
    /** 允许换行（仅水平方向有意义） */
    wrap: { type: Boolean, default: false },
    /** 交叉轴对齐，默认 center */
    align: { type: String as PropType<SpaceAlign>, default: "center" },
    className: { type: String, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () => {
      const items = flattenSlots((slots.default?.() ?? []) as VNode[]);
      // 阶梯 → 修饰类；数值 / [水平, 垂直] → inline gap（[h, v] 换算为 gap: v h）
      const sizeCls = typeof props.size === "string" ? `ax-space--${props.size}` : undefined;
      const gapStyle: CSSProperties | undefined =
        typeof props.size === "number"
          ? { gap: `${props.size}px` }
          : Array.isArray(props.size)
            ? { gap: `${props.size[1]}px ${props.size[0]}px` }
            : undefined;
      return h(
        "div",
        {
          ...attrs,
          class: cx(
            "ax-space",
            sizeCls,
            props.align !== "center" && `ax-space--align-${props.align}`,
            props.direction === "vertical" && "ax-space--vertical",
            props.wrap && "ax-space--wrap",
            props.className,
            attrs.class as string,
          ),
          style: [gapStyle, attrs.style as CSSProperties],
        },
        items.map((item, index) =>
          h("div", { class: "ax-space__item", key: index }, [
            item,
            slots.split && index < items.length - 1
              ? h("span", { class: "ax-space__split", "aria-hidden": "true" }, slots.split())
              : null,
          ]),
        ),
      );
    };
  },
});

export type RowGutter = "xs" | "sm" | "md" | "lg" | "xl";

/** Row · 12 列栅格容器，窄屏堆叠为 1 列 */
export const Row = defineComponent({
  name: "Row",
  props: {
    /** 列间距：阶梯（默认 md）；或像素数、[水平, 垂直] 像素元组 */
    gutter: { type: [String, Number, Array] as PropType<RowGutter | number | [number, number]>, default: "md" },
    className: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const gutterCls = typeof props.gutter === "string" && props.gutter !== "md" ? `ax-row--gutter-${props.gutter}` : undefined;
      // 数值 / [水平, 垂直] → 自定义属性下发：水平为列间距，垂直为行间距
      const gutterStyle: Record<string, string> | undefined =
        typeof props.gutter === "number"
          ? { "--row-gutter": `${props.gutter}px`, "--row-gutter-y": `${props.gutter}px` }
          : Array.isArray(props.gutter)
            ? { "--row-gutter": `${props.gutter[0]}px`, "--row-gutter-y": `${props.gutter[1]}px` }
            : undefined;
      return h(
        "div",
        {
          ...attrs,
          class: cx("ax-row", gutterCls, props.className, attrs.class as string),
          style: [gutterStyle, attrs.style as CSSProperties],
        },
        slots.default?.(),
      );
    };
  },
});

export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ColOffset = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** Col · 栅格列：span 只取 1–12；offset 空列；xs/sm/md/lg 按断点覆盖跨列数 */
export const Col = defineComponent({
  name: "Col",
  props: {
    /** 占列数 1–12，默认 12（整行） */
    span: { type: Number as PropType<ColSpan>, default: 12 },
    /** 左侧空出的列数 0–11，默认 0 */
    offset: { type: Number as PropType<ColOffset>, default: 0 },
    /** <576px 时的跨列数 */
    xs: { type: Number as PropType<ColSpan | undefined>, default: undefined },
    /** ≥576px 时的跨列数 */
    sm: { type: Number as PropType<ColSpan | undefined>, default: undefined },
    /** ≥768px 时的跨列数 */
    md: { type: Number as PropType<ColSpan | undefined>, default: undefined },
    /** ≥992px 时的跨列数 */
    lg: { type: Number as PropType<ColSpan | undefined>, default: undefined },
    className: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        "div",
        {
          ...attrs,
          class: cx(
            "ax-col",
            `ax-col--${props.span}`,
            props.offset > 0 && `ax-col--offset-${props.offset}`,
            props.xs !== undefined && `ax-col--xs-${props.xs}`,
            props.sm !== undefined && `ax-col--sm-${props.sm}`,
            props.md !== undefined && `ax-col--md-${props.md}`,
            props.lg !== undefined && `ax-col--lg-${props.lg}`,
            props.className,
            attrs.class as string,
          ),
        },
        slots.default?.(),
      );
  },
});

export interface SiderProps {
  /** 侧栏定宽（px），默认由内容撑开 */
  width?: number;
  className?: string;
}

/** Sider · 侧栏（Layout 的直接子级时自动 has-sider） */
export const LayoutSider = defineComponent({
  name: "LayoutSider",
  props: {
    width: { type: Number, default: undefined },
    className: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        "aside",
        {
          ...attrs,
          class: cx("ax-layout__sider", props.className, attrs.class as string),
          style:
            props.width !== undefined
              ? { flex: `0 0 ${props.width}px`, width: `${props.width}px`, ...(attrs.style as CSSProperties) }
              : (attrs.style as CSSProperties),
        },
        slots.default?.(),
      );
  },
});

function isSider(node: VNode): boolean {
  return typeof node === "object" && node !== null && node.type === LayoutSider;
}

export interface LayoutProps {
  /** 含侧栏时切换为横向骨架；缺省时自动检测直接子级中的 Sider */
  hasSider?: boolean;
  className?: string;
}

/** Layout · 页面骨架：Header / Sider / Content / Footer；窄屏侧栏回到内容上方 */
export const Layout = defineComponent({
  name: "Layout",
  props: {
    hasSider: { type: Boolean, default: undefined },
    className: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const nodes = flattenSlots((slots.default?.() ?? []) as VNode[]);
      const auto = nodes.some(isSider);
      return h(
        "section",
        {
          ...attrs,
          class: cx("ax-layout", (props.hasSider ?? auto) && "ax-layout--has-sider", props.className, attrs.class as string),
        },
        slots.default?.(),
      );
    };
  },
});

/** Layout.Header · 顶栏 */
export const LayoutHeader = defineComponent({
  name: "LayoutHeader",
  setup(_, { attrs, slots }) {
    return () => h("header", { ...attrs, class: cx("ax-layout__header", attrs.class as string) }, slots.default?.());
  },
});

/** Layout.Content · 主内容区 */
export const LayoutContent = defineComponent({
  name: "LayoutContent",
  setup(_, { attrs, slots }) {
    return () => h("main", { ...attrs, class: cx("ax-layout__content", attrs.class as string) }, slots.default?.());
  },
});

/** Layout.Footer · 页脚 */
export const LayoutFooter = defineComponent({
  name: "LayoutFooter",
  setup(_, { attrs, slots }) {
    return () => h("footer", { ...attrs, class: cx("ax-layout__footer", attrs.class as string) }, slots.default?.());
  },
});

/** 与 React 版对齐：Layout.Header / Layout.Sider / Layout.Content / Layout.Footer 静态挂载 */
export const LayoutWithParts = Object.assign(Layout, {
  Header: LayoutHeader,
  Sider: LayoutSider,
  Content: LayoutContent,
  Footer: LayoutFooter,
});
