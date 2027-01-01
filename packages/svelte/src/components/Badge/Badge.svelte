<script module lang="ts">
  export interface BadgeProps {
    /** 计数：0 隐藏、1–99 直显、超出截断为 99+；无数字时用 dot */
    count?: number;
    /** 圆点：表示「有新内容」 */
    dot?: boolean;
    /** 圆点的可访问名称（圆点必须有标签，默认「有新内容」） */
    dotLabel?: string;
    /** 计数截断上限，默认 99 */
    overflow?: number;
    /** 计数为 0 时是否显示，默认隐藏 */
    showZero?: boolean;
    class?: string;
    /** 宿主元素；徽标 / 圆点叠在其右上角并偏移 8，不遮挡宿主 */
    children?: import("svelte").Snippet;
  }
</script>

<script lang="ts">
  /** Badge · 圆点表示「有新内容」（role=img + 标签）；计数徽标 16px 高、偏移 8 */
  import { cx } from "../../utils";

  let { count, dot = false, dotLabel = "有新内容", overflow = 99, showZero = false, class: className, children }: BadgeProps = $props();

  const showCount = $derived(
    !dot && count !== undefined && (count !== 0 || showZero),
  );
  const text = $derived(count !== undefined && count > overflow ? `${overflow}+` : String(count));
</script>

{#if dot}
  {#if children != null}
    <span class={cx("ax-badge", className)}>
      {@render children()}
      <span role="img" aria-label={dotLabel} class="ax-badge__dot"></span>
    </span>
  {:else}
    <span class={cx("ax-badge", "ax-badge--inline", className)}>
      <span role="img" aria-label={dotLabel} class="ax-badge__dot"></span>
    </span>
  {/if}
{:else if showCount}
  {#if children != null}
    <span class={cx("ax-badge", className)}>
      {@render children()}
      <span class="ax-badge__count">{text}</span>
    </span>
  {:else}
    <span class={cx("ax-badge", "ax-badge--inline", className)}>
      <span class="ax-badge__count">{text}</span>
    </span>
  {/if}
{:else if children != null}
  {@render children()}
{/if}
