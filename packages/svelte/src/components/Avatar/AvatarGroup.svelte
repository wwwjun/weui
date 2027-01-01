<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { AvatarSize } from "./Avatar.svelte";

  export interface AvatarGroupProps {
    /** 最多展示的头像数，默认 4；超出折叠为 +N 计数 */
    max?: number;
    /** 统一注入未指定 size 的子头像 */
    size?: AvatarSize;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /**
   * AvatarGroup · 组内重叠 8px，最多 max 个 + 计数。
   * 与 React 版的差异：snippet 无法逐项遍历与克隆，size 注入经 context（Avatar 未指定 size 时跟随），
   * 超出 max 的头像在挂载后从 DOM 折叠并追加 +N 计数（适用于静态头像列表）。
   */
  import { setContext } from "svelte";
  import { cx } from "../../utils";

  let { max = 4, size, class: className, children }: AvatarGroupProps = $props();

  setContext("ax-avatar-group", { get size() { return size; } });

  let container = $state<HTMLDivElement>();

  $effect(() => {
    const node = container;
    if (!node || node.dataset.groupOrganized) return;
    node.dataset.groupOrganized = "1";
    const avatars = Array.from(node.querySelectorAll<HTMLElement>(":scope > .ax-avatar"));
    const rest = avatars.length - max;
    if (rest > 0) {
      avatars.slice(max).forEach((el) => el.remove());
      const more = document.createElement("span");
      more.className = cx("ax-avatar", "ax-avatar--more", size && `ax-avatar--${size}`);
      more.textContent = `+${rest}`;
      node.appendChild(more);
    }
  });
</script>

<div bind:this={container} class={cx("ax-avatar-group", className)}>
  {@render children?.()}
</div>
