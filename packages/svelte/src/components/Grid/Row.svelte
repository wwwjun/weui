<script module lang="ts">
  import type { Snippet } from "svelte";

  export type RowGutter = "xs" | "sm" | "md" | "lg" | "xl";

  export interface RowProps {
    /** 列间距：阶梯（默认 md）；或像素数、[水平, 垂直] 像素元组 */
    gutter?: RowGutter | number | [number, number];
    class?: string;
    style?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Row · 12 列栅格容器，窄屏堆叠为 1 列 */
  import { cx } from "../../utils";

  let { gutter = "md", class: className, style, children }: RowProps = $props();

  const gutterCls = $derived(typeof gutter === "string" && gutter !== "md" ? `ax-row--gutter-${gutter}` : undefined);
  // 数值 / [水平, 垂直] → 自定义属性下发：水平为列间距，垂直为行间距
  const gutterStyle = $derived(
    typeof gutter === "number"
      ? `--row-gutter: ${gutter}px; --row-gutter-y: ${gutter}px;`
      : Array.isArray(gutter)
        ? `--row-gutter: ${gutter[0] ?? 0}px; --row-gutter-y: ${gutter[1] ?? 0}px;`
        : "",
  );
</script>

<div class={cx("ax-row", gutterCls, className)} style="{gutterStyle}{style ?? ""}">
  {@render children?.()}
</div>
