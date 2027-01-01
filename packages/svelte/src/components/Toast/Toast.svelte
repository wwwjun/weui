<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { IconName } from "../Icon/names";

  /** 出现位置：bottom 底部居中（默认）/ top 顶部居中 / center 屏幕正中 */
  export type ToastPosition = "bottom" | "top" | "center";

  /** 状态类型：决定前置图标与其颜色 */
  export type ToastType = "success" | "danger" | "warning" | "info";

  const TYPE_ICON: Record<ToastType, IconName> = {
    success: "check",
    danger: "error",
    warning: "warning",
    info: "info",
  };

  export interface ToastProps extends Record<string, unknown> {
    content: string | Snippet;
    /** 受控显示 */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** 自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭），默认 4000 */
    duration?: number;
    /** 出现位置，默认 bottom */
    position?: ToastPosition;
    /** 距对应屏幕边缘的偏移（数字按 px；center 时忽略），默认跟随主题 space-lg */
    offset?: number | string;
    /** 状态类型：显示前置彩色图标（success ✓ / danger ⊗ / warning ⚠ / info ⓘ） */
    type?: ToastType;
    /** 容器内渲染：传入后 portal 到该容器，定位由 fixed 改为 absolute（容器需 position:relative），不再弹到视口 */
    container?: () => HTMLElement | null;
    /** 显示右侧关闭按钮 */
    closable?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * Toast：单条轻反馈；surface + 1px 边 + elevation-lg；进入只做透明度；role="status"。
   * 支持位置（top/bottom/center）与偏移、状态图标（type）、duration=0 不自动消失、closable 关闭按钮。
   */
  import Portal from "../Portal.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { content, open, defaultOpen = false, onOpenChange, duration = 4000, position = "bottom", offset, type, container, closable = false, class: className }: ToastProps = $props();

  const openState = useControllableState<boolean>({
    get value() {
      return open;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.(next),
  });

  $effect(() => {
    if (!openState.value || duration <= 0) return;
    const timer = window.setTimeout(() => openState.set(false), duration);
    return () => window.clearTimeout(timer);
  });

  const shown = $derived(openState.value);
  const offsetStyle = $derived(
    offset !== undefined && position !== "center"
      ? `${position}: ${typeof offset === "number" ? `${offset}px` : offset}`
      : undefined,
  );
</script>

{#if shown}
  <Portal {container}>
    <div
      role="status"
      class={cx(
        "ax-toast",
        position !== "bottom" && `ax-toast--${position}`,
        container && "ax-toast--contained",
        className,
      )}
      style={offsetStyle}
    >
      {#if type}
        <Icon
          name={TYPE_ICON[type]}
          size="sm"
          class={cx("ax-toast__icon", `ax-toast__icon--${type}`)}
        />
      {/if}
      <span class="ax-toast__content">
        {#if typeof content === "string"}{content}{:else}{@render content()}{/if}
      </span>
      {#if closable}
        <button type="button" class="ax-toast__close" aria-label="关闭" onclick={() => openState.set(false)}>
          <Icon name="close" size="sm" />
        </button>
      {/if}
    </div>
  </Portal>
{/if}
