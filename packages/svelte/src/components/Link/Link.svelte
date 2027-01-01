<script module lang="ts">
  /** Link · 正文内下划线或独立链接；不整段染色 */
  export interface LinkProps extends Record<string, unknown> {
    /** 独立链接：1px 底线 + 行尾箭头；默认为正文内下划线形态 */
    standalone?: boolean;
    /** 外部链接：自动补 target=_blank 与 rel=noopener noreferrer */
    external?: boolean;
    target?: string | null;
    rel?: string | null;
    class?: string;
    children?: import("svelte").Snippet;
    /** DOM 引用（bind:ref 获取） */
    ref?: HTMLAnchorElement | null;
  }
</script>

<script lang="ts">
  import { cx } from "../../utils";

  let {
    standalone = false,
    external = false,
    class: className,
    children,
    target,
    rel,
    ref = $bindable(null),
    ...rest
  }: LinkProps = $props();
</script>

<a
  bind:this={ref}
  {...rest}
  class={cx("ax-link", { "ax-link--standalone": standalone }, className)}
  target={external ? target ?? "_blank" : target}
  rel={external ? rel ?? "noopener noreferrer" : rel}
>
  {#if children}{@render children()}{/if}
  {#if standalone}
    <svg
      class="ax-link__arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
      stroke-linecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  {/if}
</a>
