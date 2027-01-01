<script module lang="ts">
  import type { Snippet } from "svelte";

  /** 描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多使用两种 */
  export type TagVariant = "outline" | "soft" | "solid";

  export interface TagProps {
    /** 描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多使用两种 */
    variant?: TagVariant;
    children?: Snippet;
    /** 带总数：名称后接等宽数字；计数为 0 时整个标签不渲染 */
    count?: number;
    /** 可关闭：渲染带 aria-label 的关闭按钮 */
    closable?: boolean;
    onclose?: (event: MouseEvent) => void;
    /** 关闭按钮的可访问名称，默认「移除标签」 */
    closeLabel?: string;
    /** 可勾选：用于筛选多选，渲染为 aria-pressed 的按钮 */
    selectable?: boolean;
    /** 勾选状态（受控） */
    pressed?: boolean;
    /** 勾选初始状态（非受控） */
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean, event: MouseEvent) => void;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Tag · 不承担主操作。可勾选与可关闭不要同时使用（按钮里不能再嵌按钮），同时传入时按可勾选处理。
   * 与 React 版的差异：children 是 snippet、无法从节点提取文字，closeLabel 默认「移除标签」；
   * 需要读出具体名称时请显式传 closeLabel。
   */
  import { cx } from "../../utils";
  import { useControllableState } from "../_controllable.svelte";

  let {
    variant = "outline",
    children,
    count,
    closable = false,
    onclose,
    closeLabel,
    selectable = false,
    pressed,
    defaultPressed = false,
    onPressedChange,
    disabled = false,
    class: className,
  }: TagProps = $props();

  const pressedState = useControllableState<boolean>({
    get value() {
      return pressed;
    },
    // defaultPressed 只在挂载时读一次，属预期行为
    // svelte-ignore state_referenced_locally
    defaultValue: defaultPressed,
  });
  const isPressed = $derived(pressedState.value);
  const showClose = $derived(closable && !selectable);

  function handleClick(event: MouseEvent) {
    if (pressed === undefined) pressedState.set(!isPressed);
    onPressedChange?.(!isPressed, event);
  }
</script>

{#if count !== 0}
  {#snippet content()}
    <span class="ax-tag__label">{#if children}{@render children()}{/if}</span>{#if count !== undefined}<span
        class="ax-tag__count">{count}</span
      >{/if}{#if showClose}
      <button
        type="button"
        class="ax-tag__close ax-hit-area"
        aria-label={closeLabel ?? "移除标签"}
        {disabled}
        onclick={(event) => {
          event.stopPropagation();
          onclose?.(event);
        }}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1"
          stroke-linecap="square"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    {/if}
  {/snippet}

  {#if selectable}
    <button
      type="button"
      class={cx("ax-tag", `ax-tag--${variant}`, { "ax-tag--selectable": selectable, "is-selected": selectable && isPressed }, className)}
      aria-pressed={isPressed}
      {disabled}
      onclick={handleClick}
    >
      {@render content()}
    </button>
  {:else}
    <span class={cx("ax-tag", `ax-tag--${variant}`, className)}>{@render content()}</span>
  {/if}
{/if}
