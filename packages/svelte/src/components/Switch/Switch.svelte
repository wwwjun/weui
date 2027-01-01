<script module lang="ts">
  export interface SwitchProps extends Record<string, unknown> {
    /** 可见的标签文字（规范要求开关必须有可见标签） */
    children?: import("svelte").Snippet;
    /** 轨道内「开」的文字；与 offText 成对使用，轨道宽度自适应较长一侧 */
    onText?: string;
    /** 轨道内「关」的文字；与 onText 成对使用 */
    offText?: string;
    class?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  /**
   * Switch · 原生 checkbox + role="switch"，因此空格键切换、label 关联都是原生行为；
   * 滑钮位置是状态的第二信号，不只靠颜色。
   * 带文字时轨道为真实 DOM（grid 叠放两段文字），宽度自动适应较长一侧，不再需要固定宽配置。
   */
  import { cx } from "../../utils";

  let { children, onText, offText, class: className, ref = $bindable(null), ...rest }: SwitchProps = $props();

  const hasText = $derived(onText !== undefined || offText !== undefined);
</script>

<label class={cx("ax-switch", className)}>
  <input bind:this={ref} {...rest} type="checkbox" role="switch" class="ax-switch__input" />
  <span class={cx("ax-switch__track", hasText && "ax-switch__track--text")} aria-hidden="true">
    {#if hasText}
      <span class="ax-switch__text ax-switch__text--on">{onText}</span>
      <span class="ax-switch__text ax-switch__text--off">{offText}</span>
    {/if}
    <span class="ax-switch__knob"></span>
  </span>
  <span class="ax-switch__label">{#if children}{@render children()}{/if}</span>
</label>
