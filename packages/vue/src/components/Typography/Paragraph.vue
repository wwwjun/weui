<script setup lang="ts">
/**
 * Paragraph · 正文段落，行宽上限 75 字符。
 * copyable 显示复制按钮；传 { text } 可指定被复制内容（缺省取字符串插槽内容）。
 */
import { computed, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";
import CopyButton from "./CopyButton.vue";

export type ParagraphSize = "xs" | "sm" | "md";

export interface ParagraphProps {
  /** xs 12 / sm 14 / md 16（默认 sm，即正文 14） */
  size?: ParagraphSize;
  /** 单行截断省略号（段落默认换行不截断） */
  ellipsis?: boolean;
  /** 显示复制按钮；可传 { text } 指定被复制内容 */
  copyable?: boolean | { text?: string };
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ParagraphProps>(), {
  size: "sm",
  ellipsis: false,
  copyable: false,
});

const attrs = useAttrs();
const slots = useSlots();

function extractSlotText(): string {
  const nodes = slots.default?.() ?? [];
  for (const node of nodes) {
    if (typeof node === "string") return node;
    if (node && typeof node === "object" && typeof node.children === "string") return node.children;
  }
  return "";
}

const copyText = computed(() =>
  typeof props.copyable === "object" && props.copyable.text ? props.copyable.text : extractSlotText(),
);
const showCopy = computed(() => Boolean(props.copyable) && Boolean(copyText.value));
</script>

<template>
  <p
    :class="
      cx(
        'ax-paragraph',
        props.size !== 'sm' && `ax-paragraph--${props.size}`,
        props.ellipsis && 'ax-typography--ellipsis',
        attrs.class as string,
      )
    "
  >
    <slot />
    <CopyButton v-if="showCopy" :text="copyText" />
  </p>
</template>
