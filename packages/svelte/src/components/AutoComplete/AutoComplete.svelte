<script module lang="ts">
  export interface AutoCompleteOption {
    value: string;
    /** 展示内容，缺省用 value */
    label?: string;
    disabled?: boolean;
  }

  export interface AutoCompleteProps extends Record<string, unknown> {
    options: AutoCompleteOption[];
    /** 受控输入值 */
    value?: string;
    defaultValue?: string;
    /** 输入变化（含建议选中回填） */
    onChange?: (value: string) => void;
    /** 选中某条建议 */
    onSelect?: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * AutoComplete：输入建议列表。
   * 匹配段 500 字重；上下键 + Enter 选择；Esc 关闭；选中回填输入框。
   * React 版 label 支持 ReactNode（含高亮片段）；Svelte 版 label 为纯字符串，
   * 匹配段的高亮由组件内部渲染（无法从字符串里取）。
   */
  import Floating from "../Floating.svelte";
  import { cx } from "../../utils";

  let { options, value: valueProp, defaultValue = "", onChange, onSelect, placeholder, disabled = false, id, class: className }: AutoCompleteProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const inputId = $derived(id ?? `ax-autocomplete-${autoId}`);
  const listboxId = $derived(`${inputId}-listbox`);

  // svelte-ignore state_referenced_locally
  let ownValue = $state(defaultValue);
  let open = $state(false);
  let activeIndex = $state(-1);

  let inputEl = $state<HTMLInputElement | null>(null);

  const value = $derived(valueProp !== undefined ? valueProp : ownValue);
  const setValue = (next: string) => {
    if (valueProp === undefined) ownValue = next;
    onChange?.(next);
  };

  // 简单包含匹配；空输入不展示
  const matches = $derived(value.trim() === "" ? [] : options.filter((o) => o.value.includes(value.trim())));
  const listOpen = $derived(open && matches.length > 0);

  function commit(option: AutoCompleteOption) {
    setValue(option.value);
    onSelect?.(option.value);
    open = false;
    activeIndex = -1;
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!listOpen) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      let next = activeIndex + 1;
      while (next < matches.length && matches[next]!.disabled) next += 1;
      activeIndex = next < matches.length ? next : activeIndex;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      let next = activeIndex - 1;
      while (next >= 0 && matches[next]!.disabled) next -= 1;
      activeIndex = next >= 0 ? next : activeIndex;
    } else if (event.key === "Enter") {
      const option = matches[activeIndex];
      if (option && !option.disabled) {
        event.preventDefault();
        commit(option);
      }
    }
  }

  /** 匹配段的三段拆分（用于 500 字重高亮） */
  function splitMatch(option: AutoCompleteOption): { before: string; match: string; after: string } | null {
    const query = value.trim();
    const idx = option.value.indexOf(query);
    if (idx < 0 || query === "") return null;
    return {
      before: option.value.slice(0, idx),
      match: option.value.slice(idx, idx + query.length),
      after: option.value.slice(idx + query.length),
    };
  }
</script>

<span class={cx("ax-autocomplete", className)}>
  <input
    bind:this={inputEl}
    id={inputId}
    type="text"
    role="combobox"
    aria-expanded={listOpen}
    aria-controls={listOpen ? listboxId : undefined}
    aria-autocomplete="list"
    aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
    class="ax-autocomplete__input"
    {placeholder}
    {disabled}
    value={value}
    oninput={(event) => {
      setValue(event.currentTarget.value);
      open = true;
      activeIndex = -1;
    }}
    onfocus={() => (open = true)}
    onkeydown={handleKeyDown}
  />
  <Floating
    open={listOpen}
    anchor={inputEl}
    placement="bottom-start"
    layer="dropdown"
    closeOnEscape={false}
    returnFocus={false}
    tabindex={-1}
    onClose={() => (open = false)}
    id={listboxId}
    role="listbox"
    class="ax-autocomplete__panel"
  >
    {#each matches as option, index (option.value)}
      <button
        type="button"
        id={`${listboxId}-${index}`}
        role="option"
        aria-selected={index === activeIndex}
        class={cx("ax-autocomplete__option", {
          "ax-autocomplete__option--active": index === activeIndex,
          "ax-autocomplete__option--disabled": option.disabled,
        })}
        disabled={option.disabled}
        onmousedown={(event) => {
          // mousedown 提交，避免 input blur 先关面板
          event.preventDefault();
          commit(option);
        }}
      >
        {#if option.label !== undefined}
          {option.label}
        {:else if option.label === undefined && splitMatch(option) !== null}
          {splitMatch(option)!.before}<strong class="ax-autocomplete__match">{splitMatch(option)!.match}</strong>{splitMatch(option)!.after}
        {:else}
          {option.value}
        {/if}
      </button>
    {/each}
  </Floating>
</span>
