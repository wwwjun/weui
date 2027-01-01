<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface InputNumberProps extends Record<string, unknown> {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number | undefined) => void;
    /** 步长，默认 1 */
    step?: number;
    /** 精度（小数位数），默认 0 */
    precision?: number;
    /** 最小值（边界禁用） */
    min?: number;
    /** 最大值（边界禁用） */
    max?: number;
    disabled?: boolean;
    label?: string | Snippet;
    error?: string | Snippet;
    helperText?: string | Snippet;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * InputNumber：输入 + 步进按钮（32px，边界禁用）；步长 / 精度 / 范围可见；数字等宽。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";
  import { clampNumber, numberBounds } from "@weui-skill/core";

  let {
    value: valueProp,
    defaultValue,
    onChange,
    step = 1,
    precision = 0,
    min,
    max,
    disabled = false,
    label,
    error,
    helperText,
    id: idProp,
    class: className,
    ...rest
  }: InputNumberProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const inputId = $derived(idProp ?? `ax-input-number-${autoId}`);

  let inputEl = $state<HTMLInputElement | null>(null);

  function clamp(next: number): number {
    return clampNumber(next, { min, max, precision });
  }

  // svelte-ignore state_referenced_locally
  let inner = $state<number | undefined>(defaultValue);
  const current = $derived(valueProp !== undefined ? valueProp : inner);
  const shown = $derived(current !== undefined ? clamp(current).toFixed(precision) : "");

  function commit(raw: string) {
    if (raw.trim() === "") {
      if (valueProp === undefined) inner = undefined;
      onChange?.(undefined);
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    if (valueProp === undefined) inner = clamp(parsed);
    onChange?.(clamp(parsed));
  }

  function bump(delta: number) {
    const next = clamp((current ?? 0) + delta);
    if (valueProp === undefined) inner = next;
    onChange?.(next);
  }

  const bounds = $derived(numberBounds(current, min, max));
  const atMin = $derived(bounds.atMin);
  const atMax = $derived(bounds.atMax);

  // 外部值变化时同步显示（不 remount，保持焦点）
  $effect(() => {
    if (inputEl) inputEl.value = shown;
  });

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!disabled) bump(step);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!disabled) bump(-step);
    }
  }
</script>

<span class={cx("ax-input-number", className)}>
  {#if label}
    <label class="ax-input-number__label" for={inputId}>
      {#if typeof label === "string"}{label}{:else}{@render label()}{/if}
    </label>
  {/if}
  <span class="ax-input-number__group">
    <input
      {...rest}
      bind:this={inputEl}
      id={inputId}
      type="text"
      inputmode="decimal"
      class="ax-input-number__input"
      value={shown}
      {disabled}
      aria-invalid={error !== undefined || undefined}
      onblur={(event) => commit(event.currentTarget.value)}
      onkeydown={handleKeyDown}
    />
    <span class="ax-input-number__steppers">
      <button
        type="button"
        class="ax-input-number__step"
        aria-label="增加"
        disabled={disabled || atMax}
        onclick={() => bump(step)}
      >
        <Icon name="plus" size="sm" />
      </button>
      <button
        type="button"
        class="ax-input-number__step"
        aria-label="减少"
        disabled={disabled || atMin}
        onclick={() => bump(-step)}
      >
        <Icon name="minus" size="sm" />
      </button>
    </span>
  </span>
  {#if error !== undefined}
    <span class="ax-input-number__error" role="alert">
      {#if typeof error === "string"}{error}{:else}{@render error()}{/if}
    </span>
  {:else if helperText !== undefined}
    <span class="ax-input-number__helper">
      {#if typeof helperText === "string"}{helperText}{:else}{@render helperText()}{/if}
    </span>
  {/if}
</span>
