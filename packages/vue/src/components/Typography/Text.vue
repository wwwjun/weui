<script setup lang="ts">
/**
 * Text · 行内文本；语义色只作辅助说明，不单独承载状态。
 * copyable 显示复制按钮；传 { text } 可指定被复制内容（缺省取字符串插槽内容）。
 */
import { computed, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";
import CopyButton from "./CopyButton.vue";

export type TextSize = "xs" | "sm" | "md";
/** 语义色文字：与文字说明并用，不单独承载状态 */
export type TextType = "default" | "muted" | "warning" | "danger" | "success";

export interface TextProps {
  /** xs 12 / sm 14 / md 16（默认 md） */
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
  copyable?: boolean | { text?: string };
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TextProps>(), {
  size: "md",
  type: "default",
  strong: false,
  underline: false,
  delete: false,
  mark: false,
  code: false,
  ellipsis: false,
  copyable: false,
});

const attrs = useAttrs();
const slots = useSlots();

/** 与 React 版对齐：只有纯字符串 / 数字内容时才可作为缺省复制源 */
function extractSlotText(): string {
  const nodes = slots.default?.() ?? [];
  for (const node of nodes) {
    if (typeof node === "string") return node;
    if (node && typeof node === "object" && typeof node.children === "string") return node.children;
    if (node && typeof node === "object" && typeof node.children === "number") return String(node.children);
  }
  return "";
}

const copyText = computed(() =>
  typeof props.copyable === "object" && props.copyable.text ? props.copyable.text : extractSlotText(),
);
const showCopy = computed(() => Boolean(props.copyable) && Boolean(copyText.value));
</script>

<template>
  <span
    :class="
      cx(
        'ax-text',
        props.size !== 'md' && `ax-text--${props.size}`,
        props.type !== 'default' && `ax-typography--${props.type}`,
        props.strong && 'ax-typography--strong',
        props.underline && 'ax-typography--underline',
        props.delete && 'ax-typography--delete',
        props.mark && 'ax-typography--mark',
        props.ellipsis && 'ax-typography--ellipsis',
        attrs.class as string,
      )
    "
  >
    <code v-if="props.code" class="ax-typography__code"><slot /></code>
    <slot v-else />
    <CopyButton v-if="showCopy" :text="copyText" />
  </span>
</template>
