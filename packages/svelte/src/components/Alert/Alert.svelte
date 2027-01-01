<script module lang="ts">
  import type { Snippet } from "svelte";

  /** 四类状态；info 无专属图形，复用 info 图标与 action 色 */
  export type AlertVariant = "info" | "success" | "warning" | "danger";

  export interface AlertProps {
    /** 四类状态，默认 info */
    variant?: AlertVariant;
    /** 标题：14 / 500 */
    title?: Snippet;
    /** 紧急提示用 role="alert"（打断朗读）；一般提示用 role="status" */
    urgent?: boolean;
    /** 可关闭：渲染带 aria-label 的关闭按钮，点击后整条消失 */
    closable?: boolean;
    onclose?: () => void;
    /** 关闭按钮的可访问名称，默认「关闭提示」 */
    closeLabel?: string;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Alert · 1px 边 + surface 底 + 左侧 2px 状态竖线；前置 20px 线描状态图标 */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let { variant = "info", title, urgent = false, closable = false, onclose, closeLabel, class: className, children }: AlertProps = $props();

  let closed = $state(false);
</script>

{#if !closed}
  <div role={urgent ? "alert" : "status"} class={cx("ax-alert", `ax-alert--${variant}`, className)}>
    <Icon name={variant === "danger" ? "error" : variant} class="ax-alert__icon" />
    <div class="ax-alert__content">
      {#if title}<div class="ax-alert__title">{@render title()}</div>{/if}
      {#if children}<div class="ax-alert__body">{@render children()}</div>{/if}
    </div>
    {#if closable}
      <button
        type="button"
        class="ax-alert__close ax-hit-area"
        aria-label={closeLabel ?? "关闭提示"}
        onclick={() => {
          closed = true;
          onclose?.();
        }}
      >
        <Icon name="close" size="sm" />
      </button>
    {/if}
  </div>
{/if}
