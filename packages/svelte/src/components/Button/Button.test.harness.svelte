<script lang="ts">
  /** 测试夹具：Button 各变体与图标形态 */
  import Button from "./Button.svelte";
  import type { ButtonVariant } from "./Button.svelte";
  import type { ControlSize } from "../../types";

  interface Props {
    text?: string;
    variant?: ButtonVariant;
    size?: ControlSize;
    type?: "button" | "submit" | "reset";
    dashed?: boolean;
    block?: boolean;
    disabled?: boolean;
    loading?: boolean;
    loadingLabel?: string;
    name?: string;
    className?: string;
    ariaLabel?: string;
    /** 渲染前置与后置图标 */
    withIcons?: boolean;
    /** 图标按钮形态：只有 aria-label 与图标、无文字 */
    iconOnly?: boolean;
    /** 不传 children（空按钮） */
    empty?: boolean;
    onclick?: (event: MouseEvent) => void;
  }

  let {
    text = "保存",
    variant,
    size,
    type,
    dashed,
    block,
    disabled,
    loading,
    loadingLabel,
    name,
    className,
    ariaLabel,
    withIcons = false,
    iconOnly = false,
    empty = false,
    onclick,
  }: Props = $props();

  const passthrough = $derived({
    ...(variant !== undefined ? { variant } : {}),
    ...(size !== undefined ? { size } : {}),
    ...(type !== undefined ? { type } : {}),
    ...(dashed !== undefined ? { dashed } : {}),
    ...(block !== undefined ? { block } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(loading !== undefined ? { loading } : {}),
    ...(loadingLabel !== undefined ? { loadingLabel } : {}),
    ...(name !== undefined ? { name } : {}),
    ...(className !== undefined ? { class: className } : {}),
    ...(onclick !== undefined ? { onclick } : {}),
  });
</script>

{#snippet leadIcon()}<svg data-testid="lead"></svg>{/snippet}
{#snippet trailIcon()}<svg data-testid="trail"></svg>{/snippet}
{#snippet squareIcon()}<svg data-testid="icon-only"></svg>{/snippet}

{#if empty}
  <Button {...passthrough} />
{:else if iconOnly}
  <Button aria-label={ariaLabel} icon={squareIcon} {...passthrough} />
{:else if withIcons}
  <Button icon={leadIcon} iconAfter={trailIcon} {...passthrough}>{text}</Button>
{:else}
  <Button {...passthrough}>{text}</Button>
{/if}
