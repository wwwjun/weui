<script module lang="ts">
  import type { Snippet } from "svelte";

  /**
   * 分组容器。除以下几项外，标准 HTML 属性（id、style、data-* 等）原样透传到容器元素：
   * role 固定为 group；可访问名称统一由 label 提供，所以不开放 aria-label / aria-labelledby。
   */
  export interface CheckGroupProps extends Record<string, unknown> {
    /** 组的可访问名称 */
    label?: string | Snippet;
    /** 横排（默认，间距 20）或竖排 */
    orientation?: "horizontal" | "vertical";
    class?: string;
    children?: Snippet;
  }

</script>

<script lang="ts">
  /** CheckGroup · Checkbox / Radio 的分组容器：role=group + 可访问名称 */
  import { cx } from "../../utils";

  let { label, orientation = "horizontal", class: className, children, ...rest }: CheckGroupProps = $props();

  const uid = $props.id();
  const labelId = `ax-check-group-${uid}`;
  const labelledBy = $derived(label && typeof label !== "string" ? labelId : undefined);
</script>

<div
  {...rest}
  role="group"
  aria-label={typeof label === "string" ? label : undefined}
  aria-labelledby={labelledBy}
  class={cx("ax-check-group", { "ax-check-group--vertical": orientation === "vertical" }, className)}
>
  {#if labelledBy}
    <span id={labelId} class="ax-visually-hidden">
      {#if typeof label !== "string" && label}{@render label()}{/if}
    </span>
  {/if}
  {@render children?.()}
</div>
