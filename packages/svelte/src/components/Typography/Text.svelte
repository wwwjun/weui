<script module lang="ts">
  import type { Snippet } from "svelte";

  /** xs 12 / sm 14 / md 16（默认 md） */
  export type TextSize = "xs" | "sm" | "md";
  /** 语义色文字：与文字说明并用，不单独承载状态 */
  export type TextType = "default" | "muted" | "warning" | "danger" | "success";

  export interface Copyable {
    /** 被复制的内容；缺省时取渲染文本 */
    text?: string;
  }

  export interface TextProps {
    size?: TextSize;
    /** 语义色，默认正文色 */
    type?: TextType;
    strong?: boolean;
    underline?: boolean;
    delete?: boolean;
    /** action 色 + 1px 底线的标记文字 */
    mark?: boolean;
    /** 行内 code */
    code?: boolean;
    ellipsis?: boolean;
    /** 显示复制按钮；可传 { text } 指定被复制内容 */
    copyable?: boolean | Copyable;
    /** 显式指定复制内容（snippet 无法提取文本时的兜底，优先级低于 copyable.text） */
    copyText?: string;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Text · 行内文本；语义色只作辅助说明，不单独承载状态 */
  import CopyButton from "./CopyButton.svelte";
  import { cx } from "../../utils";

  let {
    size = "md",
    type = "default",
    strong = false,
    underline = false,
    delete: del = false,
    mark = false,
    code = false,
    ellipsis = false,
    copyable = false,
    copyText,
    class: className,
    children,
  }: TextProps = $props();

  // snippet 无法像 React 那样提取字符串 children：挂载后从渲染文本读取，作为复制兜底
  let extracted = $state("");
  const resolvedCopy = $derived(
    typeof copyable === "object" && copyable.text ? copyable.text : (copyText ?? extracted),
  );
  const captureText = () => (node: HTMLElement) => {
    extracted = (node.textContent ?? "").trim();
    return () => {};
  };
</script>

<span
  class={cx(
    "ax-text",
    size !== "md" && `ax-text--${size}`,
    type !== "default" && `ax-typography--${type}`,
    strong && "ax-typography--strong",
    underline && "ax-typography--underline",
    del && "ax-typography--delete",
    mark && "ax-typography--mark",
    ellipsis && "ax-typography--ellipsis",
    className,
  )}
  {@attach captureText()}
>
  {#if code}<code class="ax-typography__code">{@render children?.()}</code>{:else}{@render children?.()}{/if}
  {#if copyable && resolvedCopy}<CopyButton text={resolvedCopy} />{/if}
</span>
