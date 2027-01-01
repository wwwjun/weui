<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface SelectOption {
    value: string;
    label: string | Snippet;
    disabled?: boolean;
  }

  export interface SelectProps extends Record<string, unknown> {
    options: SelectOption[];
    /** 选中值；内部统一为数组（单选时长度 ≤ 1） */
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
    /** 多选：面板保持打开，回显弱化标签 */
    multiple?: boolean;
    placeholder?: string;
    disabled?: boolean;
    /** 标签在上 */
    label?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Select：下划线触发器 + 16px 线描箭头（展开转 180°）；面板 surface + 1px 边 + 2px 圆角、
   * 无投影，项高 32；选中 = action 文字 + 左侧 1px 竖线；多选弱化标签回显（可移除、
   * 末行「+ 添加」、>3 折叠 +N）；自绘面板，不用原生弹层。
   */
  import Floating from "../Floating.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { RovingFocus } from "../_roving";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { options, value: valueProp, defaultValue, onChange, multiple = false, placeholder, disabled = false, label, class: className }: SelectProps = $props();

  const value = useControllableState<string[]>({
    get value() {
      return valueProp;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultValue ?? [],
    onChange: (next) => onChange?.(next),
  });

  const open = useControllableState<boolean>({
    get value() {
      return undefined;
    },
    defaultValue: false,
  });

  let triggerEl = $state<HTMLButtonElement | null>(null);
  const roving = new RovingFocus({ itemSelector: ".ax-select__option", orientation: "vertical" });

  const close = () => open.set(false);
  const shown = $derived(options.filter((option) => value.value.includes(option.value)));

  function pick(option: SelectOption) {
    if (option.disabled) return;
    if (multiple) {
      value.set(
        value.value.includes(option.value)
          ? value.value.filter((v) => v !== option.value)
          : [...value.value, option.value],
      );
    } else {
      value.set([option.value]);
      close();
    }
  }

  function remove(v: string) {
    value.set(value.value.filter((item) => item !== v));
  }

  const optionLabelOf = (option: SelectOption) =>
    typeof option.label === "string" ? option.label : option.value;
</script>

<span class={cx("ax-select", className)}>
  {#if label}<span class="ax-select__label">{label}</span>{/if}
  <button
    type="button"
    bind:this={triggerEl}
    class={cx("ax-select__trigger", { "ax-select__trigger--disabled": disabled })}
    {disabled}
    aria-haspopup="listbox"
    aria-expanded={open.value}
    aria-label={label}
    onclick={() => open.set(!open.value)}
  >
    {#if multiple && shown.length > 0}
      <span class="ax-select__tags">
        {#each shown.slice(0, 3) as option (option.value)}
          <span class="ax-select__tag">
            {#if typeof option.label === "string"}{option.label}{:else}{@render option.label()}{/if}
            <!-- 触发器本身是 button：移除控件用 role="button" 的 span，避免嵌套 button -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <span
              role="button"
              tabindex={0}
              class="ax-select__tag-remove"
              aria-label={`移除 ${optionLabelOf(option)}`}
              onclick={(event) => {
                event.stopPropagation();
                remove(option.value);
              }}
              onkeydown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  remove(option.value);
                }
              }}
            >
              <Icon name="close" size="sm" />
            </span>
          </span>
        {/each}
        {#if shown.length > 3}
          <span class="ax-select__more">+{shown.length - 3}</span>
        {/if}
        <span class="ax-select__add">添加</span>
      </span>
    {:else if shown.length > 0}
      <span class="ax-select__value">
        {#if typeof shown[0]!.label === "string"}{shown[0]!.label}{:else}{@render shown[0]!.label()}{/if}
      </span>
    {:else}
      <span class="ax-select__placeholder">{placeholder ?? "请选择"}</span>
    {/if}
    <Icon name="down" size="sm" class="ax-select__arrow" />
  </button>
  <Floating
    open={open.value && !disabled}
    anchor={triggerEl}
    layer="dropdown"
    matchWidth
    initialFocus={shown.length === 0 ? "first" : "none"}
    tabindex={-1}
    onClose={close}
    role="listbox"
    aria-multiselectable={multiple || undefined}
    aria-label={label}
    class="ax-select__panel"
    onkeydown={(e) => roving.keydown(e, e.currentTarget as HTMLElement)}
  >
    {#each options as option (option.value)}
      <button
        type="button"
        role="option"
        aria-selected={value.value.includes(option.value)}
        class={cx("ax-select__option", {
          "ax-select__option--selected": value.value.includes(option.value),
          "ax-select__option--disabled": option.disabled,
        })}
        disabled={option.disabled}
        onclick={() => pick(option)}
      >
        <span class="ax-select__option-label">
          {#if typeof option.label === "string"}{option.label}{:else}{@render option.label()}{/if}
        </span>
      </button>
    {/each}
  </Floating>
</span>
