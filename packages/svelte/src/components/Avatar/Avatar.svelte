<script module lang="ts">
  /** sm 24 / md 32 / lg 40，默认 md */
  export type AvatarSize = "sm" | "md" | "lg";
  /** 状态圆点：success / warning / danger；不承载唯一信息 */
  export type AvatarStatus = "success" | "warning" | "danger";

  export interface AvatarProps {
    size?: AvatarSize;
    /** 头像图 URL；加载失败回退到首字 */
    src?: string;
    /** 图片替代文本；无 src 时可读出文字 */
    alt?: string;
    /** 右上角状态圆点（8px + 2px surface 外圈） */
    status?: AvatarStatus;
    class?: string;
    children?: import("svelte").Snippet;
  }
</script>

<script lang="ts">
  /** Avatar · 24 / 32 / 40 圆形；无图用姓氏单字（surface-muted 底）；图片加载失败回退首字 */
  import { getContext } from "svelte";
  import { cx } from "../../utils";

  let { size, src, alt, status, class: className, children }: AvatarProps = $props();

  // 组内未指定 size 的头像跟随 AvatarGroup 注入的尺寸
  const group = getContext<{ size?: AvatarSize } | null>("ax-avatar-group");
  const effectiveSize = $derived(size ?? group?.size ?? "md");

  let failed = $state(false);
  const showImg = $derived(Boolean(src) && !failed);

  // snippet 无法取文字：先渲染原文，挂载后读回并只显示首字（无图与图片失败共用该回退）
  let childrenText = $state("");
  const captureText = () => (node: HTMLElement) => {
    childrenText = (node.textContent ?? "").trim();
    return () => {};
  };
</script>

<span class={cx("ax-avatar", `ax-avatar--${effectiveSize}`, className)}>
  {#if showImg}
    <img class="ax-avatar__img" {src} alt={alt ?? ""} onerror={() => (failed = true)} />
  {:else}
    <span class="ax-avatar__initial" {@attach captureText()}>
      {#if childrenText}{childrenText.charAt(0)}{:else}{@render children?.()}{/if}
    </span>
  {/if}
  {#if status}
    <span class={cx("ax-avatar__dot", `ax-avatar__dot--${status}`)} aria-hidden="true"></span>
  {/if}
</span>
