<script module lang="ts">
  export interface SkeletonProps extends Record<string, unknown> {
    /** 文本块行数，默认 3 */
    lines?: number;
    /** 组合骨架：40px 圆头像 + 标题 + 两行（忽略 lines） */
    avatar?: boolean;
    /** 可访问名称 */
    label?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Skeleton · 块高 12 / 16，surface-muted，0 圆角；透明度 0.6→1 循环 1.2s；
   * 组合骨架 = 40px 圆头像 + 标题 + 两行。建议仅在加载预计 > 1s 时出现；
   * 挂载骨架时容器应带 aria-busy="true"。
   */
  import { cx } from "../../utils";

  let { lines = 3, avatar = false, label = "加载中", class: className }: SkeletonProps = $props();

  const blocks = $derived(avatar ? [] : Array.from({ length: Math.max(1, lines) }, (_, i) => i));
</script>

<div role="status" aria-label={label} class={cx("ax-skeleton", avatar && "ax-skeleton--avatar", className)}>
  {#if avatar}
    <span class="ax-skeleton__avatar" aria-hidden="true"></span>
    <div class="ax-skeleton__body" aria-hidden="true">
      <span class="ax-skeleton__block ax-skeleton__block--md ax-skeleton__block--title"></span>
      <span class="ax-skeleton__block"></span>
      <span class="ax-skeleton__block ax-skeleton__block--last"></span>
    </div>
  {:else}
    <div class="ax-skeleton__body" aria-hidden="true">
      {#each blocks as i (i)}
        <span
          class={cx("ax-skeleton__block", i === 0 && "ax-skeleton__block--md", i === blocks.length - 1 && blocks.length > 1 && "ax-skeleton__block--last")}
        ></span>
      {/each}
    </div>
  {/if}
</div>
