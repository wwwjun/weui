<script module lang="ts">
  import type { Snippet } from "svelte";

  export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  export type ColOffset = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

  export interface ColProps {
    /** 占列数 1–12，默认 12（整行） */
    span?: ColSpan;
    /** 左侧空出的列数 0–11，默认 0 */
    offset?: ColOffset;
    /** <576px 时的跨列数 */
    xs?: ColSpan;
    /** ≥576px 时的跨列数 */
    sm?: ColSpan;
    /** ≥768px 时的跨列数 */
    md?: ColSpan;
    /** ≥992px 时的跨列数 */
    lg?: ColSpan;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Col · 栅格列：span 只取 1–12；offset 空列；xs/sm/md/lg 按断点覆盖跨列数 */
  import { cx } from "../../utils";

  let { span = 12, offset = 0, xs, sm, md, lg, class: className, children }: ColProps = $props();
</script>

<div
  class={cx(
    "ax-col",
    `ax-col--${span}`,
    offset > 0 && `ax-col--offset-${offset}`,
    xs !== undefined && `ax-col--xs-${xs}`,
    sm !== undefined && `ax-col--sm-${sm}`,
    md !== undefined && `ax-col--md-${md}`,
    lg !== undefined && `ax-col--lg-${lg}`,
    className,
  )}
>
  {@render children?.()}
</div>
