<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface ModalProps extends Record<string, unknown> {
    open: boolean;
    title?: string | Snippet;
    children?: Snippet;
    /** 确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮 */
    confirm?: boolean;
    /** 危险确认：徽章与确认按钮转 danger */
    danger?: boolean;
    okText?: string;
    cancelText?: string;
    onOk?: () => void;
    /** Esc / 遮罩点击也走取消 */
    onCancel?: () => void;
    /** 底部操作插槽（非确认形态） */
    footer?: Snippet;
    /** 面板宽度，≤ 480 */
    width?: number | string;
    /** 点击遮罩关闭，默认 true */
    closeOnScrim?: boolean;
    /** 无 title 时提供给 dialog 的可访问名称 */
    "aria-label"?: string;
    /** 容器内渲染：传入后遮罩与面板只覆盖该容器（absolute 定位，容器需 position:relative），不锁 body 滚动 */
    container?: () => HTMLElement | null;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Modal：宽 ≤ 480，内边距 32，2px 圆角，surface，无重投影；遮罩 scrim；
   * 标题宋体 22；焦点锁定、Esc、焦点回原位（trapFocus）。
   */
  import Portal from "../Portal.svelte";
  import Button from "../Button/Button.svelte";
  import { useModalLayer } from "../_modal.svelte";
  import { cx } from "../../utils";

  let {
    open,
    title,
    children,
    confirm = false,
    danger = false,
    okText = "确认",
    cancelText = "取消",
    onOk,
    onCancel,
    footer,
    width,
    closeOnScrim = true,
    container,
    id: idProp,
    class: className,
    "aria-label": ariaLabel,
  }: ModalProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const titleId = $derived(idProp ?? `ax-modal-${autoId}`);

  let panel = $state<HTMLElement>();
  // svelte-ignore state_referenced_locally
  const modal = useModalLayer(() => open, () => panel ?? null, {
    onClose: () => onCancel?.(),
    lockScroll: !container,
  });

  const close = () => onCancel?.();
</script>

{#if open}
  <Portal {container}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class={cx("ax-modal__scrim", container && "ax-modal__scrim--contained")}
      onclick={closeOnScrim ? close : undefined}
      aria-hidden="true"
    ></div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      bind:this={panel}
      role="dialog"
      aria-modal="true"
      tabindex={-1}
      aria-labelledby={title !== undefined ? titleId : undefined}
      aria-label={title === undefined ? ariaLabel : undefined}
      onkeydown={(e) => modal.keydown(e)}
      class={cx("ax-modal", container && "ax-modal--contained", className)}
      style={width !== undefined ? `width: ${typeof width === "number" ? `${width}px` : width}` : undefined}
    >
      {#if confirm}
        <span aria-hidden="true" class={cx("ax-modal__badge", { "ax-modal__badge--danger": danger })}>
          ？
        </span>
      {/if}
      {#if title !== undefined}
        <div id={titleId} class="ax-modal__title">
          {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
        </div>
      {/if}
      <div class="ax-modal__body">{@render children?.()}</div>
      {#if confirm}
        <div class="ax-modal__footer">
          <Button variant="secondary" onclick={close}>
            {cancelText}
          </Button>
          <Button variant={danger ? "danger" : "primary"} onclick={() => onOk?.()}>
            {okText}
          </Button>
        </div>
      {:else if footer !== undefined}
        <div class="ax-modal__footer">{@render footer()}</div>
      {/if}
    </div>
  </Portal>
{/if}
