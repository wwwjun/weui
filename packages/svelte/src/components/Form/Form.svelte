<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface FormProps extends Record<string, unknown> {
    /** 提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过 */
    validate?: (values: Record<string, string>) => Record<string, string>;
    /** 校验通过后的提交 */
    onSubmit?: (values: Record<string, string>) => void;
    /** 校验未通过：带错误表回触，随后滚动并聚焦首个错误控件 */
    onInvalidSubmit?: (errors: Record<string, string>) => void;
    /** ≥768px 起两列排布（默认单列） */
    twoColumns?: boolean;
    /** 必填图例，默认「＊ 为必填项」；传 false 关闭 */
    legend?: string | Snippet | false;
    class?: string;
    children?: Snippet;
  }

  export const DEFAULT_LEGEND = "＊ 为必填项";
</script>

<script lang="ts">
  /**
   * Form：单列优先（≥768 可两列）；字段间距 20、分组 32；
   * 提交校验全部，未通过时滚动并聚焦首个错误控件。
   * 失焦校验格式由输入控件与调用方在 blur 时完成，Form 不拦截。
   */
  import { cx } from "../../utils";

  let { validate, onSubmit, onInvalidSubmit, twoColumns = false, legend = DEFAULT_LEGEND, class: className, children }: FormProps = $props();

  let rootEl = $state<HTMLFormElement | null>(null);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = rootEl;
    if (!form) return;
    const values: Record<string, string> = {};
    for (const [key, entry] of new FormData(form).entries()) {
      if (typeof entry === "string") values[key] = entry;
    }
    const errors = validate?.(values) ?? {};
    const failed = Object.keys(errors).length > 0;
    if (failed) {
      onInvalidSubmit?.(errors);
      // 滚动并聚焦首个错误控件
      const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (firstInvalid) {
        if (typeof firstInvalid.scrollIntoView === "function") {
          firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
        }
        firstInvalid.focus({ preventScroll: true });
      }
      return;
    }
    await onSubmit?.(values);
  }
</script>

<form
  bind:this={rootEl}
  class={cx("ax-form", { "ax-form--two-columns": twoColumns }, className)}
  novalidate
  onsubmit={handleSubmit}
>
  {#if legend !== false}
    <p class="ax-form__legend">
      {#if typeof legend === "string"}{legend}{:else}{@render legend()}{/if}
    </p>
  {/if}
  <div class="ax-form__body">{@render children?.()}</div>
</form>
