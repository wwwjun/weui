<script module lang="ts">
  import type { Snippet } from "svelte";
  import { resolveFieldA11y, type FieldIds } from "@weui-skill/core";

  /** 文案类属性双形态：纯字符串或 snippet（富内容） */
  export type FieldContent = string | Snippet;

  export type { FieldIds };

  export interface FieldProps {
    /** 关联控件的 id */
    htmlFor: string;
    label?: FieldContent;
    /** 必填：标签前置 danger 星号 */
    required?: boolean;
    /** 有值即错误态：danger 色文案，并由控件 aria-describedby 指向 */
    error?: FieldContent;
    helperText?: FieldContent;
    /** 计数：超限时计数转 danger 并加入 aria-describedby */
    count?: { value: number; max: number };
    /** 由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致 */
    ids: FieldIds;
    class?: string;
    children?: Snippet;
  }

  /**
   * useFieldA11y · 输入类组件共用：生成帮助 / 错误 / 计数三个文案节点的 id，
   * 并算出控件需要的 aria-invalid 与 aria-describedby。在组件里用 $derived 调用保持响应。
   */
  export function useFieldA11y(options: {
    error?: FieldContent;
    helperText?: FieldContent;
    over: boolean;
    /** 使用方额外传入的 aria-describedby，原样保留 */
    extraDescribedBy?: string;
    /** 组件实例的稳定标识（$props.id()），用于生成 SSR/水化一致的文案节点 id */
    uid: string;
  }) {
    const n = options.uid;
    return resolveFieldA11y({
      helperId: `ax-field-helper-${n}`,
      errorId: `ax-field-error-${n}`,
      countId: `ax-field-count-${n}`,
      hasError: Boolean(options.error),
      hasHelperText: Boolean(options.helperText),
      over: options.over,
      extraDescribedBy: options.extraDescribedBy,
    });
  }
</script>

<script lang="ts">
  /**
   * Field · 标签 + 控件 + 帮助 / 错误 / 计数。Input 与 Textarea 共用，本身不渲染控件。
   */
  import { cx } from "../../utils";

  let {
    htmlFor,
    label,
    required = false,
    error,
    helperText,
    count,
    ids,
    class: className,
    children,
  }: FieldProps = $props();

  const over = $derived(count ? count.value > count.max : false);
</script>

<div class={cx("ax-field", className)}>
  {#if label}
    <label class="ax-field__label" for={htmlFor}>
      {#if required}<span class="ax-field__required" aria-hidden="true">＊</span>{/if}
      {#if typeof label === "string"}{label}{:else}{@render label()}{/if}
    </label>
  {/if}
  {@render children?.()}
  {#if error || helperText || count}
    <div class="ax-field__row">
      {#if error}
        <p class="ax-field__message ax-field__message--error" id={ids.errorId}>
          {#if typeof error === "string"}{error}{:else}{@render error()}{/if}
        </p>
      {:else if helperText}
        <p class="ax-field__message" id={ids.helperId}>
          {#if typeof helperText === "string"}{helperText}{:else}{@render helperText()}{/if}
        </p>
      {/if}
      {#if count}
        <span class={cx("ax-field__count", { "is-over": over })} id={ids.countId}>{count.value} / {count.max}</span>
      {/if}
    </div>
  {/if}
</div>
