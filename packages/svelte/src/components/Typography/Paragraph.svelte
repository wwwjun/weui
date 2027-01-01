<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { TextSize, Copyable } from "./Text.svelte";

  export interface ParagraphProps {
    /** xs 12 / sm 14 / md 16（默认 sm，即正文 14） */
    size?: TextSize;
    /** 单行截断省略号（段落默认换行不截断） */
    ellipsis?: boolean;
    copyable?: boolean | Copyable;
    /** 显式指定复制内容（snippet 无法提取文本时的兜底，优先级低于 copyable.text） */
    copyText?: string;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Paragraph · 正文段落，行宽上限 75 字符 */
  import CopyButton from "./CopyButton.svelte";
  import { cx } from "../../utils";

  let { size = "sm", ellipsis = false, copyable = false, copyText, class: className, children }: ParagraphProps =
    $props();

  let extracted = $state("");
  const resolvedCopy = $derived(
    typeof copyable === "object" && copyable.text ? copyable.text : (copyText ?? extracted),
  );
  const captureText = () => (node: HTMLElement) => {
    extracted = (node.textContent ?? "").trim();
    return () => {};
  };
</script>

<p
  class={cx("ax-paragraph", size !== "sm" && `ax-paragraph--${size}`, ellipsis && "ax-typography--ellipsis", className)}
  {@attach captureText()}
>
  {@render children?.()}
  {#if copyable && resolvedCopy}<CopyButton text={resolvedCopy} />{/if}
</p>
