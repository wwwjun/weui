<script module lang="ts">
  import type { Snippet } from "svelte";

  export type StepStatus = "wait" | "process" | "finish" | "error";

  export interface StepItem {
    key: string;
    title: string | Snippet;
    description?: string | Snippet;
    /** 显式指定状态；缺省按 current 推导（之前 finish、当前 process、之后 wait） */
    status?: StepStatus;
  }

  export interface StepsProps extends Record<string, unknown> {
    items: StepItem[];
    /** 当前步索引（从 0 起），用于推导未显式指定状态的项 */
    current?: number;
    /** 排列方向；缺省时超过 4 步自动转纵向 */
    direction?: "horizontal" | "vertical";
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Steps · 序号宋体 14、节点 20px 细边圆；完成段 action；
   * 当前 aria-current="step"；错误步节点与文字转 danger（空心）；> 4 步转纵向。
   */
  import { cx } from "../../utils";

  let { items, current = 0, direction, class: className }: StepsProps = $props();

  const resolved = $derived(direction ?? (items.length > 4 ? "vertical" : "horizontal"));

  const statusOf = (item: StepItem, index: number): StepStatus => {
    if (item.status) return item.status;
    if (index < current) return "finish";
    if (index === current) return "process";
    return "wait";
  };
</script>

<ol
  class={cx("ax-steps", resolved === "vertical" && "ax-steps--vertical", className)}
  aria-label="步骤"
>
  {#each items as item, index (item.key)}
    <li
      aria-current={statusOf(item, index) === "process" ? "step" : undefined}
      class={cx("ax-steps__item", `ax-steps__item--${statusOf(item, index)}`)}
    >
      <span class="ax-steps__node" aria-hidden="true">
        {index + 1}
      </span>
      <div class="ax-steps__text">
        <div class="ax-steps__title">
          {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
        </div>
        {#if item.description !== undefined}
          <div class="ax-steps__desc">
            {#if typeof item.description === "string"}{item.description}{:else}{@render item.description()}{/if}
          </div>
        {/if}
      </div>
    </li>
  {/each}
</ol>
