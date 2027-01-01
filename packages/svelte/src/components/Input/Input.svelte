<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { ControlSize } from "../../types";
  import type { FieldContent } from "../Field/Field.svelte";

  export type InputVariant = "underline" | "contained";

  export interface InputProps extends Record<string, unknown> {
    size?: ControlSize;
    /** underline 下划线（默认，表单）/ contained 方框（容器内的搜索、筛选、工具条） */
    variant?: InputVariant;
    /** 标签在上，与输入框 label[for] 关联 */
    label?: FieldContent;
    /** 必填：标签前置 danger 星号 */
    required?: boolean;
    /** 有值即错误态：danger 边 + 12px 文案，aria-describedby 指向文案 */
    error?: FieldContent;
    helperText?: FieldContent;
    /** 显示计数「已输入 / maxLength」，超限转 danger */
    showCount?: boolean;
    /** 原生最大长度；showCount 时不交给原生截断 */
    maxLength?: number | null;
    /** 前置 16/20/24px 线描图标 */
    prefix?: Snippet;
    /** 后置内容 */
    suffix?: Snippet;
    class?: string;
    id?: string;
    /** 受控值；传了即受控，不传时可用 defaultValue 初始化非受控输入 */
    value?: string | number | readonly string[];
    defaultValue?: string | number | readonly string[];
    onchange?: (event: Event & { currentTarget: HTMLInputElement }) => void;
    "aria-describedby"?: string;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLInputElement | null;
  }

</script>

<script lang="ts">
  /**
   * Input · 受控（value）与非受控（defaultValue）均可；showCount 在两种模式下都能读到当前值。
   */
  import Field, { useFieldA11y } from "../Field/Field.svelte";
  import { cx } from "../../utils";

  let {
    size = "md",
    variant = "underline",
    label,
    required,
    error,
    helperText,
    showCount = false,
    maxLength,
    prefix,
    suffix,
    class: className,
    id: idProp,
    value,
    defaultValue,
    onchange,
    "aria-describedby": ariaDescribedBy,
    ref = $bindable(null),
    ...rest
  }: InputProps = $props();

  const uid = $props.id();
  const autoId = `ax-input-${uid}`;
  const id = $derived(idProp ?? autoId);
  // 非受控时在本地跟随输入，供计数使用（defaultValue 只在挂载时读一次，属预期行为）
  // svelte-ignore state_referenced_locally
  let inner = $state(typeof defaultValue === "string" ? defaultValue : "");
  const current = $derived(value !== undefined ? String(value) : inner);
  const over = $derived(showCount && maxLength !== undefined && maxLength !== null && current.length > maxLength);
  const a11y = $derived(useFieldA11y({ error, helperText, over, extraDescribedBy: ariaDescribedBy, uid }));
  const plain = $derived(!label && !error && !helperText && !showCount);

  // 非受控时的初始值：挂载时写入一次（defaultValue 变化不重放，与 React 的 defaultValue 语义一致）
  const initValue = (initial?: string | number | readonly string[]) => (node: HTMLInputElement) => {
    if (initial !== undefined && node.value === "") node.value = String(initial);
    return () => {};
  };

  // 显示计数时不做原生截断，超限后的错误态才可见
  function handleInput(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    if (value === undefined) inner = target.value;
    onchange?.(event as Event & { currentTarget: HTMLInputElement });
    // 受控时 value 是唯一事实来源：使用方未在 onchange 里更新时，把输入退回原值（对齐 React 行为）
    if (value !== undefined && target.value !== String(value)) target.value = String(value);
  }
</script>

{#snippet control()}
  <div
    class={cx(
      "ax-input-wrap",
      // 尺寸 / 形态变量挂 wrap（input 与 affix 兄弟节点都从它继承）
      `ax-input-wrap--${size}`,
      variant === "contained" && "ax-input-wrap--contained",
    )}
  >
    {#if prefix}
      <span class="ax-input__affix ax-input__affix--start" aria-hidden="true">{@render prefix()}</span>
    {/if}
    <input
      {...rest}
      bind:this={ref}
      {id}
      required={required}
      {...value !== undefined ? { value: String(value) } : {}}
      {@attach initValue(value === undefined ? defaultValue : undefined)}
      maxlength={showCount ? undefined : maxLength}
      oninput={handleInput}
      class={cx(
        "ax-input",
        `ax-input--${size}`,
        {
          "ax-input--contained": variant === "contained",
          "ax-input--with-prefix": Boolean(prefix),
          "ax-input--with-suffix": Boolean(suffix),
        },
        className,
      )}
      aria-invalid={a11y.invalid || undefined}
      aria-describedby={a11y.describedBy}
    />
    {#if suffix}
      <!-- suffix 可能含交互控件（如清除按钮），不能 aria-hidden -->
      <span class="ax-input__affix ax-input__affix--end">{@render suffix()}</span>
    {/if}
  </div>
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
