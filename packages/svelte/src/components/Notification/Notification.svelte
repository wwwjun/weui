<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface NotificationProps extends Record<string, unknown> {
    title: string | Snippet;
    content?: string | Snippet;
    /** success / danger，默认 success；状态圆点并入标题行 */
    type?: "success" | "danger";
    /** 受控显示 */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** 自动关闭毫秒数，默认 8000 */
    duration?: number;
    onClose?: () => void;
    /** 容器内渲染：传入后堆叠容器建在该元素内（absolute 定位，容器需 position:relative），不再固定到视口右上 */
    container?: () => HTMLElement | null;
    class?: string;
  }

  /**
   * 右上堆叠容器：多个 Notification 共用，天然堆叠；传 container 时建在容器内（absolute 定位）。
   * 组件全部卸载后（引用计数归零）移除全局容器。
   */
  export function ensureStackHost(container?: () => HTMLElement | null): HTMLElement {
    const parent: HTMLElement | null = container ? container() : document.body;
    if (container && parent) {
      // 容器内：按类查找复用（多个 Notification 共享同一堆叠容器）
      let inner = parent.querySelector<HTMLElement>(":scope > .ax-notification-stack");
      if (!inner) {
        inner = document.createElement("div");
        inner.className = "ax-notification-stack ax-notification-stack--contained";
        parent.appendChild(inner);
      }
      return inner;
    }
    let host = document.getElementById("ax-notification-stack");
    if (!host) {
      host = document.createElement("div");
      host.id = "ax-notification-stack";
      // 定位样式挂在 .ax-notification-stack（fixed 右上堆叠），id 仅作查找
      host.className = "ax-notification-stack";
      document.body.appendChild(host);
    }
    return host;
  }

  function releaseStackHost(container?: () => HTMLElement | null) {
    const current =
      document.getElementById("ax-notification-stack") ??
      container?.()?.querySelector(":scope > .ax-notification-stack");
    if (current && current.childElementCount === 0) current.remove();
  }

  let stackRefs = 0;
</script>

<script lang="ts">
  /**
   * Notification：右上堆叠，宽 ≤ 360，surface + 1px 边 + 2px 圆角 + elevation-lg，内边距 20；
   * 状态圆点并入标题行（弹性居中，偏差 ≤1px）；8s 或手动关闭。
   * 渲染到右上堆叠容器；传 container 时容器建在调用方元素内。
   */
  import Portal from "../Portal.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { useControllableState } from "../_controllable.svelte";
  import { cx } from "../../utils";

  let { title, content, type = "success", open, defaultOpen = false, onOpenChange, duration = 8000, onClose, container, class: className }: NotificationProps = $props();

  const openState = useControllableState<boolean>({
    get value() {
      return open;
    },
    // svelte-ignore state_referenced_locally
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.(next),
  });

  // 自动关闭走 close()，与手动关闭同一条回调路径（onClose 不漏发）；duration=0 不自动关闭
  $effect(() => {
    if (!openState.value || duration <= 0) return;
    const timer = window.setTimeout(() => close(), duration);
    return () => window.clearTimeout(timer);
  });

  // 堆叠容器引用计数：最后一个 Notification 卸载后移除全局容器
  $effect(() => {
    stackRefs += 1;
    return () => {
      stackRefs -= 1;
      if (stackRefs === 0) releaseStackHost(container);
    };
  });

  const shown = $derived(openState.value);
  const titleText = $derived(typeof title === "string" ? title : undefined);

  const close = () => {
    onClose?.();
    openState.set(false);
  };
</script>

{#if shown}
  <Portal container={() => ensureStackHost(container)}>
    <div
      role="status"
      aria-label={titleText}
      class={cx("ax-notification", `ax-notification--${type}`, className)}
    >
      <div class="ax-notification__head">
        <span aria-hidden="true" class="ax-notification__dot"></span>
        <span class="ax-notification__title">
          {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
        </span>
        <button type="button" class="ax-notification__close" aria-label="关闭通知" onclick={close}>
          <Icon name="close" size="sm" />
        </button>
      </div>
      {#if content !== undefined}
        <div class="ax-notification__content">
          {#if typeof content === "string"}{content}{:else}{@render content()}{/if}
        </div>
      {/if}
    </div>
  </Portal>
{/if}
