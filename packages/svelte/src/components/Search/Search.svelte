<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface SearchProps extends Record<string, unknown> {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** 防抖搜索回调（Enter 立即触发；输入变化按 debounce 延迟触发，默认 300ms） */
    onSearch?: (value: string) => void;
    /** 防抖毫秒，默认 300；传 0 关闭防抖 */
    debounce?: number;
    /** underline（默认，表单）/ contained（容器内的搜索、筛选、工具条） */
    variant?: "underline" | "contained";
    placeholder?: string;
    /** 空结果行内提示：输入非空且提供本属性时显示 */
    emptyText?: string | Snippet;
    disabled?: boolean;
    ariaLabel?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Search：下划线或方框输入 + 线描放大镜 + 清除按钮；防抖；空结果行内提示。
   */
  import Input from "../Input/Input.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let { value: valueProp, defaultValue, onChange, onSearch, debounce = 300, variant = "underline", placeholder, emptyText, disabled = false, ariaLabel, class: className }: SearchProps = $props();

  // svelte-ignore state_referenced_locally
  let inner = $state(defaultValue ?? "");
  const current = $derived(valueProp !== undefined ? valueProp : inner);
  let timer: number | null = null;

  function update(next: string) {
    if (valueProp === undefined) inner = next;
    onChange?.(next);
    if (onSearch) {
      if (timer !== null) window.clearTimeout(timer);
      if (debounce > 0) {
        // svelte-ignore state_referenced_locally
        timer = window.setTimeout(() => onSearch(next), debounce);
      } else {
        onSearch(next);
      }
    }
  }

  $effect(() => () => {
    if (timer !== null) window.clearTimeout(timer);
  });

  function clear() {
    update("");
    onSearch?.("");
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && onSearch) {
      event.preventDefault();
      if (timer !== null) window.clearTimeout(timer);
      onSearch((event.currentTarget as HTMLInputElement).value);
    }
  }
</script>

<span class={cx("ax-search", className)}>
  <Input
    type="search"
    {variant}
    value={current}
    {disabled}
    {placeholder}
    aria-label={ariaLabel}
    onchange={(event) => update((event.currentTarget as HTMLInputElement).value)}
    onkeydown={handleKeyDown}
  >
    {#snippet prefix()}
      <Icon name="search" size="sm" />
    {/snippet}
    {#snippet suffix()}
      {#if current}
        <button type="button" class="ax-search__clear" aria-label="清除" onclick={clear}>
          <Icon name="close" size="sm" />
        </button>
      {/if}
    {/snippet}
  </Input>
  {#if emptyText !== undefined && current}
    <span class="ax-search__empty" role="status">
      {#if typeof emptyText === "string"}{emptyText}{:else}{@render emptyText()}{/if}
    </span>
  {/if}
</span>
