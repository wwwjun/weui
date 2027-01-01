<script setup lang="ts">
/**
 * Title · 宋体标题，仅取六档字号中的四档；一页只用一个 level 1。
 */
import { cx } from "../../utils";

export interface TitleProps {
  /** 1–4 级标题，字号随级递减 */
  level?: 1 | 2 | 3 | 4;
  /** 单行截断省略号 */
  ellipsis?: boolean;
}

const props = withDefaults(defineProps<TitleProps>(), { level: 1, ellipsis: false });
</script>

<template>
  <component
    :is="`h${props.level}`"
    :class="cx('ax-title', `ax-title--${props.level}`, props.ellipsis && 'ax-typography--ellipsis', $attrs.class as string)"
  >
    <slot />
  </component>
</template>
