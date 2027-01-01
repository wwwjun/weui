<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface DrawerProps extends Record<string, unknown> {
    open: boolean;
    title?: string | Snippet;
    children?: Snippet;
    onClose: () => void;
    footer?: Snippet;
    /** 侧滑方向，默认 right */
    placement?: "left" | "right";
    /** 点击遮罩关闭，默认 true */
    closeOnScrim?: boolean;
    /** 无 title 时提供给 dialog 的可访问名称 */
    "aria-label"?: string;
    /** 容器内渲染：传入后遮罩与抽屉只覆盖该容器（absolute 定位，容器需 position:relative），不锁 body 滚动 */
    container?: () => HTMLElement | null;
    id?: string;
    class?: string;
  }

</script>

<script lang="ts">
  /**
   * Drawer：侧滑 400 宽，2px 圆角侧（非贴边侧）、1px 边；
   * 关闭按钮、Esc、遮罩点击三条路径齐全；焦点锁定、焦点回原位。
   */
  import Portal from "../Portal.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { useModalLayer } from "../_modal.svelte";
  import { cx } from "../../utils";

  let {
    open,
    title,
    children,
    onClose,
    footer,
    placement = "right",
    closeOnScrim = true,
    container,
    id: idProp,
    class: className,
    "aria-label": ariaLabel,
  }: DrawerProps = $props();

  // svelte-ignore state_referenced_locally
  const autoId = $props.id();
  const titleId = $derived(idProp ?? `ax-drawer-${autoId}`);

  let panel = $state<HTMLElement>();
  // svelte-ignore state_referenced_locally
  const drawer = useModalLayer(() => open, () => panel ?? null, {
    onClose,
    lockScroll: !container,
  });
</script>

{#if open}
  <Portal {container}>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class={cx("ax-drawer__scrim", container && "ax-drawer__scrim--contained")}
      onclick={closeOnScrim ? onClose : undefined}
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
      onkeydown={(e) => drawer.keydown(e)}
      data-placement={placement}
      class={cx("ax-drawer", container && "ax-drawer--contained", className)}
    >
      <div class="ax-drawer__head">
        {#if title !== undefined}
          <div id={titleId} class="ax-drawer__title">
            {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
          </div>
        {/if}
        <button type="button" class="ax-drawer__close" aria-label="关闭" onclick={onClose}>
          <Icon name="close" size="sm" />
        </button>
      </div>
      <div class="ax-drawer__body">{@render children?.()}</div>
      {#if footer !== undefined}<div class="ax-drawer__footer">{@render footer()}</div>{/if}
    </div>
  </Portal>
{/if}
