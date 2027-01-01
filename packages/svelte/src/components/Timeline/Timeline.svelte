<script module lang="ts">
  import type { Snippet } from "svelte";

  export type TimelineStatus = "finish" | "process" | "wait";

  export interface TimelineItem {
    key: string;
    title: string | Snippet;
    description?: string | Snippet;
    /** 时间戳：12px 等宽 */
    time?: string | Snippet;
    status?: TimelineStatus;
  }

  export interface TimelineProps extends Record<string, unknown> {
    items: TimelineItem[];
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Timeline · 1px 竖线 + 节点；完成 / 进行中 / 待办三态，不只靠颜色：
   * 完成 = 实心节点、进行中 = 空心节点带中点、待办 = 空节点；时间戳 12px 等宽。
   */
  import { cx } from "../../utils";

  let { items, class: className }: TimelineProps = $props();
</script>

<ul class={cx("ax-timeline", className)} aria-label="时间线">
  {#each items as item (item.key)}
    <li class={cx("ax-timeline__item", item.status && `ax-timeline__item--${item.status}`)}>
      <span class="ax-timeline__node" aria-hidden="true"></span>
      <div class="ax-timeline__content">
        <div class="ax-timeline__title">
          {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
        </div>
        {#if item.description !== undefined}
          <div class="ax-timeline__desc">
            {#if typeof item.description === "string"}{item.description}{:else}{@render item.description()}{/if}
          </div>
        {/if}
        {#if item.time !== undefined}
          <span class="ax-timeline__time">
            {#if typeof item.time === "string"}{item.time}{:else}{@render item.time()}{/if}
          </span>
        {/if}
      </div>
    </li>
  {/each}
</ul>
