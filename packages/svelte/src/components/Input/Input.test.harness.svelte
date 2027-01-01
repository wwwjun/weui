<script lang="ts">
  /** 测试夹具：Input 各形态 */
  import Input from "./Input.svelte";

  interface Props {
    label?: string;
    required?: boolean;
    error?: string;
    helperText?: string;
    showCount?: boolean;
    maxLength?: number;
    value?: string;
    defaultValue?: string;
    variant?: "underline" | "contained";
    size?: "sm" | "md" | "lg";
    withPrefix?: boolean;
    withSuffix?: boolean;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    disabled?: boolean;
    onchange?: (event: Event) => void;
  }

  let {
    label,
    required,
    error,
    helperText,
    showCount,
    maxLength,
    value,
    defaultValue,
    variant,
    size,
    withPrefix = false,
    withSuffix = false,
    ariaLabel,
    ariaDescribedBy,
    disabled,
    onchange,
  }: Props = $props();

  const passthrough = $derived({
    ...(label !== undefined ? { label } : {}),
    ...(required !== undefined ? { required } : {}),
    ...(error !== undefined ? { error } : {}),
    ...(helperText !== undefined ? { helperText } : {}),
    ...(showCount !== undefined ? { showCount } : {}),
    ...(maxLength !== undefined ? { maxLength } : {}),
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    ...(variant !== undefined ? { variant } : {}),
    ...(size !== undefined ? { size } : {}),
    ...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {}),
    ...(ariaDescribedBy !== undefined ? { "aria-describedby": ariaDescribedBy } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(onchange !== undefined ? { onchange } : {}),
  });
</script>

{#snippet prefixIcon()}<svg></svg>{/snippet}
{#snippet suffixText()}<span>搜索</span>{/snippet}

{#if withPrefix && withSuffix}
  <Input prefix={prefixIcon} suffix={suffixText} {...passthrough} />
{:else if withPrefix}
  <Input prefix={prefixIcon} {...passthrough} />
{:else if withSuffix}
  <Input suffix={suffixText} {...passthrough} />
{:else}
  <Input {...passthrough} />
{/if}
