<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { Placement } from "../_overlay";

  export interface PopconfirmProps extends Record<string, unknown> {
    /** 标题：确认问句 */
    title: string | Snippet;
    /** 补充说明，可选 */
    description?: string | Snippet;
    /** 触发器 snippet：收到 (open, toggle)，把 aria-expanded 与 onclick 接到触发元素上 */
    trigger: Snippet<[boolean, () => void]>;
    okText?: string;
    cancelText?: string;
    /** 危险确认：确认按钮转 danger 形态 */
    danger?: boolean;
    /** 受控打开状态 */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    onConfirm?: () => void;
    onCancel?: () => void;
    placement?: Placement;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Popconfirm：标题 + 说明 + 两按钮，2px 圆角面板；默认焦点在取消。
   * 不可逆操作请改用 Modal。
   * 与 React 版的差异：无 cloneElement，触发器经 snippet 注入；锚点指向触发器本体。
   */
  import Floating from "../Floating.svelte";
  import Button from "../Button/Button.svelte";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { title, description, trigger, okText = "确认", cancelText = "取消", danger = false, open, defaultOpen = false, onOpenChange, onConfirm, onCancel, placement, class: className }: PopconfirmProps = $props();

  const openState = useControllableState<boolean>({
    get value() {
      return open;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.(next),
  });

  let wrapperEl = $state<HTMLElement | null>(null);
  const anchorEl = $derived(
    wrapperEl === null
      ? null
      : ((wrapperEl.querySelector("button, [href], input, [tabindex]") as HTMLElement | null) ?? wrapperEl),
  );

  const toggle = () => openState.set((prev) => !prev);
  const close = () => openState.set(false);
</script>

<span class="ax-popconfirm__trigger" bind:this={wrapperEl}>
  {@render trigger(openState.value, toggle)}
</span>
<Floating
  open={openState.value}
  anchor={anchorEl}
  {placement}
  layer="overlay"
  initialFocus="first"
  onClose={close}
  class={cx("ax-popconfirm", className)}
>
  <div class="ax-popconfirm__title">
    {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
  </div>
  {#if description !== undefined}
    <div class="ax-popconfirm__desc">
      {#if typeof description === "string"}{description}{:else}{@render description()}{/if}
    </div>
  {/if}
  <div class="ax-popconfirm__actions">
    <!-- 取消在前：initialFocus="first" 使默认焦点落在取消 -->
    <Button size="sm" variant="secondary" onclick={() => { onCancel?.(); close(); }}>
      {cancelText}
    </Button>
    <Button size="sm" variant={danger ? "danger" : "primary"} onclick={() => { onConfirm?.(); close(); }}>
      {okText}
    </Button>
  </div>
</Floating>
