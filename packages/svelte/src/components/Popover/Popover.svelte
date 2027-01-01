<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "../_overlay";

  /** 触发器收到的参数：open / toggle 接 aria-expanded 与点击，controls 为面板 id（有 title 时） */
  export interface PopoverTriggerArgs {
    open: boolean;
    toggle: () => void;
    /** aria-haspopup 值，固定 "dialog" */
    haspopup: "dialog";
    /** 有 title 且面板打开时指向面板 id，接 aria-controls（关闭态面板不渲染，不输出引用） */
    controls: string | undefined;
  }

  export interface PopoverProps extends Record<string, unknown> {
    /** 面板内容 */
    content: string | Snippet;
    /** 面板标题，可选 */
    title?: string | Snippet;
    /** 触发器 snippet：把参数接到触发元素上 */
    trigger: Snippet<[PopoverTriggerArgs]>;
    /** 受控打开状态 */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** 首选位置，默认 bottom-start */
    placement?: Placement;
    /** 面板的可访问名称（无 title 时建议提供） */
    ariaLabel?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Popover：触发器 + 1px 边 + 2px 圆角面板；点击外部 / Esc 关闭，焦点回触发器。
   * 复杂表单请改用 Modal。
   * 与 React 版的差异：无 cloneElement，触发器经 snippet 注入 (open, toggle, haspopup, controls)；
   * 锚点在非受控包装时指向触发器本体。
   */
  import Floating from "../Floating.svelte";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { content, title, trigger, open, defaultOpen = false, onOpenChange, placement, ariaLabel, class: className }: PopoverProps = $props();

  const openState = useControllableState<boolean>({
    get value() {
      return open;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.(next),
  });

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const titleId = $derived(`ax-popover-${autoId}`);

  let wrapperEl = $state<HTMLElement | null>(null);
  /** 锚点指向触发器本体（面板关闭后焦点回触发器） */
  const anchorEl = $derived(
    wrapperEl === null
      ? null
      : ((wrapperEl.querySelector("button, [href], input, [tabindex]") as HTMLElement | null) ?? wrapperEl),
  );

  const toggle = () => openState.set((prev) => !prev);

  const triggerArgs = $derived<PopoverTriggerArgs>({
    open: openState.value,
    toggle,
    haspopup: "dialog",
    controls: title !== undefined && openState.value ? titleId : undefined,
  });
</script>

<span class="ax-popover__trigger" bind:this={wrapperEl}>
  {@render trigger(triggerArgs)}
</span>
<Floating
  open={openState.value}
  anchor={anchorEl}
  {placement}
  layer="overlay"
  onClose={() => openState.set(false)}
  aria-labelledby={title !== undefined ? titleId : undefined}
  aria-label={title !== undefined ? undefined : ariaLabel}
  id={title !== undefined ? titleId : undefined}
  class={cx("ax-popover", className)}
>
  {#if title !== undefined}
    <div class="ax-popover__title">
      {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
    </div>
  {/if}
  <div class="ax-popover__body">
    {#if typeof content === "string"}{content}{:else}{@render content()}{/if}
  </div>
</Floating>
