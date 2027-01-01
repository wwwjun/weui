<script setup lang="ts">
/**
 * Spinner · 1px 线框圆环；sm 16（按钮内）/ md 32（独立），默认 md。
 * 提供 label 时成为 role=status 并播报；不提供时对辅助技术隐藏。
 */
import { cx } from "../../utils";

export interface SpinnerProps {
  /** sm 16（按钮内）/ md 32（独立），默认 md */
  size?: "sm" | "md";
  /** 提供后成为 role=status 并播报该文案；不提供时对辅助技术隐藏 */
  label?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SpinnerProps>(), { size: "md" });
</script>

<template>
  <span
    v-bind="$attrs"
    :class="cx('ax-spinner', `ax-spinner--${props.size}`, $attrs.class as string)"
    :role="props.label ? 'status' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : true"
  />
</template>
