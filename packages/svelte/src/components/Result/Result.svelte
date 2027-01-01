<script module lang="ts">
  import type { Snippet } from "svelte";

  export type ResultStatus = "success" | "error" | "404" | "no-permission";

  const DEFAULT_TITLE: Record<ResultStatus, string> = {
    success: "操作成功",
    error: "操作失败",
    "404": "页面不存在",
    "no-permission": "无访问权限",
  };

  export interface ResultProps extends Record<string, unknown> {
    status: ResultStatus;
    title?: string | Snippet;
    description?: string | Snippet;
    /** 主操作 */
    primaryAction?: Snippet;
    /** 次操作；纵向排列时与主操作之间以 1px 线分隔 */
    secondaryAction?: Snippet;
    /** 操作纵向堆叠（默认横向） */
    stacked?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Result · 居中最大宽 480；48px 1px 线描状态图形 + 标题 22 + 说明 14；
   * 成功（✓ action 圆环）/ 失败（✕ danger）/ 404（等宽大字）/ 无权限（挂锁）；
   * 每类给主 + 次两个操作，纵向排列时 1px 线分隔。
   */
  import { cx } from "../../utils";

  let { status, title, description, primaryAction, secondaryAction, stacked = false, class: className }: ResultProps = $props();

  const hasActions = $derived(primaryAction !== undefined || secondaryAction !== undefined);
</script>

<div class={cx("ax-result", `ax-result--${status}`, className)}>
  {#if status === "404"}
    <span class="ax-result__code">404</span>
  {:else}
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      stroke-width={1}
      stroke-linecap="round"
      stroke-linejoin="round"
      class="ax-result__figure"
      aria-hidden="true"
      focusable="false"
    >
      {#if status === "success"}
        <circle cx="24" cy="24" r="17" vector-effect="non-scaling-stroke" />
        <path d="M16 24.5l6 6 10-11" vector-effect="non-scaling-stroke" />
      {/if}
      {#if status === "error"}
        <circle cx="24" cy="24" r="17" vector-effect="non-scaling-stroke" />
        <path d="M17 17l14 14M31 17L17 31" vector-effect="non-scaling-stroke" />
      {/if}
      {#if status === "no-permission"}
        <rect x="12" y="22" width="24" height="19" vector-effect="non-scaling-stroke" />
        <path d="M17 22v-6a7 7 0 0 1 14 0v6" vector-effect="non-scaling-stroke" />
        <circle cx="24" cy="30" r="2.5" fill="currentColor" stroke="none" />
        <path d="M24 32.5V36" vector-effect="non-scaling-stroke" />
      {/if}
    </svg>
  {/if}
  <div class="ax-result__title" role="heading" aria-level={1}>
    {#if typeof title === "string"}{title}{:else if title}{@render title()}{:else}{DEFAULT_TITLE[status]}{/if}
  </div>
  {#if description !== undefined}
    <p class="ax-result__desc">
      {#if typeof description === "string"}{description}{:else}{@render description()}{/if}
    </p>
  {/if}
  {#if hasActions}
    <div class={cx("ax-result__actions", stacked && "ax-result__actions--stacked")}>
      {#if primaryAction !== undefined}<div class="ax-result__action">{@render primaryAction()}</div>{/if}
      {#if secondaryAction !== undefined}<div class="ax-result__action">{@render secondaryAction()}</div>{/if}
    </div>
  {/if}
</div>
