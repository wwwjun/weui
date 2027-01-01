<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { ControlSize } from "../../types";

  /** 主 / 次 / 文字 / 危险，默认 secondary */
  export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

  export interface ButtonProps extends Record<string, unknown> {
    variant?: ButtonVariant;
    size?: ControlSize;
    /** 默认 button，避免在表单里误触发提交 */
    type?: "button" | "submit" | "reset";
    /** 虚线边框，用于「添加」类轻操作 */
    dashed?: boolean;
    /** 整行按钮，仅用于表单提交与空状态引导 */
    block?: boolean;
    /** 加载态：保留原宽、aria-busy、不响应点击 */
    loading?: boolean;
    /** 加载态提供给屏幕阅读器的文案 */
    loadingLabel?: string;
    /** 前置图标（如 <Icon name="plus" />） */
    icon?: Snippet;
    /** 后置图标 */
    iconAfter?: Snippet;
    children?: Snippet;
    class?: string;
    onclick?: (event: MouseEvent) => void;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLButtonElement | null;
  }

</script>

<script lang="ts">
  /**
   * Button。传入 aria-label 且没有 children 时自动成为图标按钮（与高度等宽的方形）。
   */
  import Spinner from "../Spinner/Spinner.svelte";
  import { cx } from "../../utils";

  let {
    variant = "secondary",
    size = "md",
    type = "button",
    dashed = false,
    block = false,
    loading = false,
    loadingLabel = "加载中",
    icon,
    iconAfter,
    class: className,
    children,
    onclick,
    ref = $bindable(null),
    ...rest
  }: ButtonProps = $props();

  const iconOnly = $derived(children == null && Boolean(rest["aria-label"]));
  const uid = $props.id();
  const labelId = `ax-button-label-${uid}`;
  // 名称固定取自文字节点：加载态追加的播报文案不会改变按钮的可访问名称
  // 无 children 时不输出 aria-labelledby——指向空 label 节点会让可访问名称变空
  const labelledBy = $derived(
    !iconOnly && children != null && !rest["aria-label"] && !rest["aria-labelledby"] ? labelId : undefined,
  );
</script>

<button
  bind:this={ref}
  {...rest}
  {type}
  class={cx(
    "ax-button",
    "ax-hit-area",
    `ax-button--${variant}`,
    `ax-button--${size}`,
    {
      "ax-button--dashed": dashed,
      "ax-button--block": block,
      "ax-button--icon-only": iconOnly,
      "is-loading": loading,
    },
    className,
  )}
  aria-busy={loading || undefined}
  aria-labelledby={labelledBy}
  onclick={loading ? undefined : onclick}
>
  {#if !iconOnly && icon}
    <span class="ax-button__icon" aria-hidden="true">{@render icon()}</span>
  {/if}
  {#if iconOnly}
    <span class="ax-button__icon" aria-hidden="true">{#if icon}{@render icon()}{/if}</span>
  {:else}
    <span class="ax-button__label" id={labelledBy}>{#if children}{@render children()}{/if}</span>
  {/if}
  {#if !iconOnly && iconAfter}
    <span class="ax-button__icon" aria-hidden="true">{@render iconAfter()}</span>
  {/if}
  {#if loading}
    <span class="ax-button__spinner" aria-hidden="true">
      <Spinner size="sm" />
    </span>
    <span class="ax-visually-hidden" role="status">{loadingLabel}</span>
  {/if}
</button>
