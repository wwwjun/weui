<script module lang="ts">
  import type { Snippet } from "svelte";

  export type SpaceSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
  export type SpaceDirection = "horizontal" | "vertical";
  export type SpaceAlign = "start" | "center" | "end" | "baseline";

  export interface SpaceProps {
    /** 间距：阶梯取 space token（默认 sm）；或像素数、[水平, 垂直] 像素元组 */
    size?: SpaceSize | number | [number, number];
    /** 排列方向，默认水平 */
    direction?: SpaceDirection;
    /** 允许换行（仅水平方向有意义） */
    wrap?: boolean;
    /** 交叉轴对齐，默认 center */
    align?: SpaceAlign;
    /** 相邻子项之间插入的分隔内容 */
    split?: Snippet;
    class?: string;
    style?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /**
   * Space · 间距容器：用 gap 表达间距，不用空 div；阶梯取 space token，数值走 inline gap。
   * 实现差异：snippet 无法逐项遍历，挂载后把直接子元素包进 display:contents 的
   * .ax-space__item 并在相邻子项之间插入 split 分隔（与 React 版的 DOM 结构一致）。
   */
  import { cx } from "../../utils";

  let {
    size = "sm",
    direction = "horizontal",
    wrap = false,
    align = "center",
    split,
    class: className,
    style,
    children,
  }: SpaceProps = $props();

  let container = $state<HTMLDivElement>();
  let splitHost = $state<HTMLDivElement>();

  // 阶梯 → 修饰类；数值 / [水平, 垂直] → inline gap（[h, v] 换算为 gap: v h）
  const gapStyle = $derived(
    typeof size === "number"
      ? `gap: ${size}px;`
      : Array.isArray(size)
        ? `gap: ${size[1]}px ${size[0] ?? 0}px;`
        : "",
  );

  $effect(() => {
    const node = container;
    if (!node || node.dataset.spaceOrganized) return;
    node.dataset.spaceOrganized = "1";
    const splitNodes = splitHost ? Array.from(splitHost.childNodes) : [];
    const items = Array.from(node.children);
    items.forEach((el, i) => {
      const item = document.createElement("div");
      item.className = "ax-space__item";
      el.parentNode?.insertBefore(item, el);
      item.appendChild(el);
      if (splitNodes.length && i < items.length - 1) {
        const sep = document.createElement("span");
        sep.className = "ax-space__split";
        sep.setAttribute("aria-hidden", "true");
        for (const n of splitNodes) sep.appendChild(n.cloneNode(true));
        node.insertBefore(sep, item.nextSibling);
      }
    });
  });
</script>

<div
  bind:this={container}
  class={cx(
    "ax-space",
    typeof size === "string" && `ax-space--${size}`,
    align !== "center" && `ax-space--align-${align}`,
    direction === "vertical" && "ax-space--vertical",
    wrap && "ax-space--wrap",
    className,
  )}
  style="{gapStyle}{style ?? ""}"
>
  {@render children?.()}
</div>

{#if split}
  <div hidden bind:this={splitHost}>{@render split()}</div>
{/if}
