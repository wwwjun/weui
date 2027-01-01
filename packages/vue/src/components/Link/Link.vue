<script setup lang="ts">
/**
 * Link · 正文内下划线或独立链接（1px 底线 + 行尾箭头）；不整段染色。
 * external 自动补 target=_blank 与 rel=noopener noreferrer。
 */
import { computed, useAttrs } from "vue";
import { cx } from "../../utils";

export interface LinkProps {
  /** 独立链接：1px 底线 + 行尾箭头；默认为正文内下划线形态 */
  standalone?: boolean;
  /** 外部链接：自动补 target=_blank 与 rel=noopener noreferrer */
  external?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<LinkProps>(), { standalone: false, external: false });
const attrs = useAttrs();

const target = computed(() => (props.external ? (attrs.target as string) ?? "_blank" : (attrs.target as string)));
const rel = computed(() =>
  props.external ? ((attrs.rel as string) ?? "noopener noreferrer") : (attrs.rel as string),
);
</script>

<template>
  <a
    v-bind="$attrs"
    :target="target"
    :rel="rel"
    :class="cx('ax-link', { 'ax-link--standalone': props.standalone }, $attrs.class as string)"
  >
    <slot />
    <svg
      v-if="props.standalone"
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
  </a>
</template>
