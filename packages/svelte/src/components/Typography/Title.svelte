<script module lang="ts">
  import type { Snippet } from "svelte";

  /** 1–4 级标题，字号随级递减 */
  export type TitleLevel = 1 | 2 | 3 | 4;

  export interface TitleProps {
    level?: TitleLevel;
    /** 单行截断省略号 */
    ellipsis?: boolean;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Title · 宋体标题，仅取六档字号中的四档；一页只用一个 level 1 */
  import { cx } from "../../utils";

  let { level = 1, ellipsis = false, class: className, children }: TitleProps = $props();
</script>

<svelte:element
  this={`h${level}`}
  class={cx("ax-title", `ax-title--${level}`, ellipsis && "ax-typography--ellipsis", className)}
>
  {@render children?.()}
</svelte:element>
