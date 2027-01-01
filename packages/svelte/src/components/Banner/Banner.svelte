<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { IconName } from "../Icon/names";

  export type BannerVariant = "info" | "success" | "warning" | "danger";

  const VARIANT_ICON: Record<BannerVariant, IconName> = {
    info: "info",
    success: "success",
    warning: "warning",
    danger: "error",
  };

  export interface BannerProps extends Record<string, unknown> {
    /** 四类状态，默认 info */
    variant?: BannerVariant;
    /** 文案 */
    children: Snippet;
    /** 操作插槽（链接或按钮） */
    action?: Snippet;
    /** 是否可关闭 */
    closable?: boolean;
    onClose?: () => void;
    /** 传入则关闭偏好持久化到 localStorage，刷新后不再出现 */
    storageKey?: string;
    /** 紧急横幅用 role="alert"，默认 role="status" */
    urgent?: boolean;
    class?: string;
  }

  function isDismissed(key?: string): boolean {
    if (!key || typeof localStorage === "undefined") return false;
    try {
      return localStorage.getItem(`ax-banner-${key}`) === "closed";
    } catch {
      return false;
    }
  }
</script>

<script lang="ts">
  /**
   * Banner：页面顶部全宽横幅——16px 状态图标 + 文案 + 操作，内边距 12×20，1px 下边线；
   * 可关闭（偏好持久化）；role=status，紧急用 alert；不叠加多条，多条合并为一条。
   */
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";

  let {
    variant = "info",
    children,
    action,
    closable = false,
    onClose,
    // svelte-ignore state_referenced_locally
    storageKey,
    urgent = false,
    class: className,
  }: BannerProps = $props();

  // svelte-ignore state_referenced_locally
  let dismissed = $state(isDismissed(storageKey));

  function close() {
    dismissed = true;
    if (storageKey && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(`ax-banner-${storageKey}`, "closed");
      } catch {
        /* 存储不可用时仅本次会话生效 */
      }
    }
    onClose?.();
  }
</script>

{#if !dismissed}
  <div role={urgent ? "alert" : "status"} class={cx("ax-banner", `ax-banner--${variant}`, className)}>
    <span aria-hidden="true" class="ax-banner__icon">
      <Icon name={VARIANT_ICON[variant]} size="sm" />
    </span>
    <span class="ax-banner__content">{@render children()}</span>
    {#if action}
      <span class="ax-banner__action">{@render action()}</span>
    {/if}
    {#if closable}
      <button type="button" class="ax-banner__close ax-hit-area" aria-label="关闭横幅" onclick={close}>
        <Icon name="close" size="sm" />
      </button>
    {/if}
  </div>
{/if}
