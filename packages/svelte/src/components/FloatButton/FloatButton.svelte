<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface FloatButtonProps extends Record<string, unknown> {
    /** 按钮内容，通常为 <Icon name="..." /> */
    children: Snippet;
    /** 无障碍名称必填：悬浮按钮没有可见文字 */
    ariaLabel: string;
    onClick?: () => void;
    disabled?: boolean;
    /** 显示 8px 圆点徽标（有新内容） */
    dot?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * FloatButton / FAB：48px action 底反色图标方按钮；固定右下、BackTop 上方 56；
   * 五态同 Button；同屏一组一个主操作（组用 FloatButtonGroup）。
   */
  import { cx } from "../../utils";

  let { children, ariaLabel, onClick, disabled = false, dot = false, class: className }: FloatButtonProps = $props();
</script>

<button
  type="button"
  aria-label={ariaLabel}
  {disabled}
  class={cx("ax-floatbutton", "ax-hit-area", { "ax-floatbutton--disabled": disabled }, className)}
  onclick={onClick}
>
  {@render children()}
  {#if dot}
    <span aria-hidden="true" class="ax-floatbutton__dot"></span>
  {/if}
</button>
