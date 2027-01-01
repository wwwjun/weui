<script module lang="ts">
  import type { Snippet } from "svelte";

  export type EmptyScene = "no-data" | "no-results" | "no-permission";

  export interface EmptyProps {
    /** 三类场景决定默认文案与图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁） */
    scene?: EmptyScene;
    /** 标题：宋体 18；缺省用场景默认文案 */
    title?: Snippet | string;
    /** 说明：14 text-muted；缺省用场景默认文案 */
    description?: Snippet | string;
    /** 一个主操作（如 Button） */
    action?: Snippet;
    class?: string;
  }

  const DEFAULT_COPY: Record<EmptyScene, { title: string; description: string }> = {
    "no-data": { title: "暂无数据", description: "这里还没有任何内容" },
    "no-results": { title: "没有找到结果", description: "换个关键词试试，或调整筛选条件" },
    "no-permission": { title: "无访问权限", description: "你没有查看此内容的权限，可向管理员申请" },
  };
</script>

<script lang="ts">
  /** Empty · 居中最大宽 320；图形 + 标题 + 说明 + 一个主操作；三类场景均给出口 */
  import { cx } from "../../utils";

  let { scene = "no-data", title, description, action, class: className }: EmptyProps = $props();

  const fallback = $derived(DEFAULT_COPY[scene]);
</script>

<div class={cx("ax-empty", className)}>
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    stroke-width="1"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="ax-empty__figure"
    aria-hidden="true"
    focusable="false"
  >
    {#if scene === "no-data"}
      <path d="M12 6h17l7 7v29H12z" vector-effect="non-scaling-stroke" />
      <path d="M29 6v7h7" vector-effect="non-scaling-stroke" />
      <path d="M17 20h14M17 26h14M17 32h9" vector-effect="non-scaling-stroke" />
    {:else if scene === "no-results"}
      <circle cx="21" cy="21" r="12" vector-effect="non-scaling-stroke" />
      <path d="M30 30l12 12" vector-effect="non-scaling-stroke" />
      <path d="M16 21h10M21 16v10" vector-effect="non-scaling-stroke" />
    {:else}
      <rect x="12" y="22" width="24" height="19" vector-effect="non-scaling-stroke" />
      <path d="M17 22v-6a7 7 0 0 1 14 0v6" vector-effect="non-scaling-stroke" />
      <circle cx="24" cy="30" r="2.5" fill="currentColor" stroke="none" />
      <path d="M24 32.5V36" vector-effect="non-scaling-stroke" />
    {/if}
  </svg>
  <div class="ax-empty__title" role="heading" aria-level={2}>
    {#if typeof title === "string"}{title}{:else if title}{@render title()}{:else}{fallback.title}{/if}
  </div>
  <p class="ax-empty__desc">
    {#if typeof description === "string"}{description}{:else if description}{@render description()}{:else}{fallback.description}{/if}
  </p>
  {#if action}<div class="ax-empty__action">{@render action()}</div>{/if}
</div>
