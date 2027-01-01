<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { FieldContent } from "../Field/Field.svelte";

  export interface TextareaProps extends Record<string, unknown> {
    /** 标签在上，与输入框 label[for] 关联 */
    label?: FieldContent;
    /** 必填：标签前置 danger 星号 */
    required?: boolean;
    /** 有值即错误态：danger 边 + 12px 文案 */
    error?: FieldContent;
    helperText?: FieldContent;
    /** 显示计数，超限转 danger 并进入错误态 */
    showCount?: boolean;
    /** 原生最大长度；showCount 时不交给原生截断 */
    maxLength?: number | null;
    /** 原生行数，默认 3 */
    rows?: number | null;
    class?: string;
    id?: string;
    value?: string | number | readonly string[];
    defaultValue?: string | number | readonly string[];
    onchange?: (event: Event & { currentTarget: HTMLTextAreaElement }) => void;
    "aria-describedby"?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLTextAreaElement | null;
  }

</script>

<script lang="ts">
  /**
   * Textarea · 最小 3 行，仅纵向拉伸。
   * 注意：showCount 时不把 maxLength 交给原生截断，否则用户看不到超限后的错误态。
   */
  import Field, { useFieldA11y } from "../Field/Field.svelte";
  import { cx } from "../../utils";

  let {
    label,
    required,
    error,
    helperText,
    showCount = false,
    maxLength,
    rows = 3,
    class: className,
    id: idProp,
    value,
    defaultValue,
    onchange,
    "aria-describedby": ariaDescribedBy,
    ref = $bindable(null),
    ...rest
  }: TextareaProps = $props();

  const uid = $props.id();
  const autoId = `ax-textarea-${uid}`;
  const id = $derived(idProp ?? autoId);
  // svelte-ignore state_referenced_locally
  let inner = $state(typeof defaultValue === "string" ? defaultValue : "");
  const current = $derived(value !== undefined ? String(value) : inner);
  const over = $derived(showCount && maxLength !== undefined && maxLength !== null && current.length > maxLength);
  const a11y = $derived(useFieldA11y({ error, helperText, over, extraDescribedBy: ariaDescribedBy, uid }));
  const plain = $derived(!label && !error && !helperText && !showCount);

  // 非受控时的初始值：挂载时写入一次（defaultValue 变化不重放，与 React 的 defaultValue 语义一致）
  const initValue = (initial?: string | number | readonly string[]) => (node: HTMLTextAreaElement) => {
    if (initial !== undefined && node.value === "") node.value = String(initial);
    return () => {};
  };

  function handleInput(event: Event) {
    const target = event.currentTarget as HTMLTextAreaElement;
    if (value === undefined) inner = target.value;
    onchange?.(event as Event & { currentTarget: HTMLTextAreaElement });
    if (value !== undefined && target.value !== String(value)) target.value = String(value);
  }
</script>

{#snippet control()}
  <textarea
    {...rest}
    bind:this={ref}
    {id}
    required={required}
    {rows}
    {...value !== undefined ? { value: String(value) } : {}}
    {@attach initValue(value === undefined ? defaultValue : undefined)}
    oninput={handleInput}
    class={cx("ax-textarea", className)}
    aria-invalid={a11y.invalid || undefined}
    aria-describedby={a11y.describedBy}
  ></textarea>
{/snippet}

{#if plain}
  {@render control()}
{:else}
  <Field
    htmlFor={id}
    {label}
    {required}
    {error}
    {helperText}
    count={showCount && maxLength != null ? { value: current.length, max: maxLength } : undefined}
    ids={a11y}
  >
    {@render control()}
  </Field>
{/if}
