<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface SegmentedOption {
    value: string;
    label: string | Snippet;
    disabled?: boolean;
  }

  export interface SegmentedProps extends Record<string, unknown> {
    /** 2–5 项；超出改用 Select */
    options: SegmentedOption[];
    value?: string;
    defaultValue?: string;
    onChange?: (value: string, prev: string) => void;
    /** 可访问名称 */
    ariaLabel?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Segmented：2–5 项同宽，1px 边容器，2px 圆角；选中 action 填充 + on-action；
   * 左右键切换（roving tabindex）。
   */
  import { RovingFocus } from "../_roving";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { options, value, defaultValue, onChange, ariaLabel, class: className }: SegmentedProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const baseId = $derived(`ax-segmented-${autoId}`);

  const selected = useControllableState<string | undefined>({
    get value() {
      return value;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultValue ?? options[0]?.value,
    onChange: (next, prev) =>
      onChange?.(next ?? options[0]!.value, prev ?? options[0]!.value),
  });

  const roving = new RovingFocus({ itemSelector: ".ax-segmented__item", orientation: "horizontal" });

  const isSelected = (option: SegmentedOption) => selected.value === option.value;
</script>

<div
  role="radiogroup"
  tabindex={-1}
  aria-label={ariaLabel}
  class={cx("ax-segmented", className)}
  onkeydown={(e) => roving.keydown(e, e.currentTarget)}
>
  {#each options as option (option.value)}
    <button
      id={`${baseId}-${option.value}`}
      type="button"
      role="radio"
      aria-checked={isSelected(option)}
      tabindex={isSelected(option) ? 0 : -1}
      class={cx("ax-segmented__item", { "ax-segmented__item--selected": isSelected(option) })}
      disabled={option.disabled}
      onclick={() => selected.set(option.value)}
    >
      {#if typeof option.label === "string"}{option.label}{:else}{@render option.label()}{/if}
    </button>
  {/each}
</div>
