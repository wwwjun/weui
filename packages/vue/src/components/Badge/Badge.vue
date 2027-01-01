<script setup lang="ts">
/**
 * Badge · 圆点表示「有新内容」（role=img + 标签）；计数徽标 16px 高、偏移 8。
 * 计数：0 隐藏、1–99 直显、超出截断为 99+；无宿主时独立渲染（inline）。
 */
import { computed, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";

export interface BadgeProps {
  /** 计数：0 隐藏、1–99 直显、超出截断为 99+；无数字时用 dot */
  count?: number;
  /** 圆点：表示「有新内容」 */
  dot?: boolean;
  /** 圆点的可访问名称（圆点必须有标签，默认「有新内容」） */
  dotLabel?: string;
  /** 计数截断上限，默认 99 */
  overflow?: number;
  /** 计数为 0 时是否显示，默认隐藏 */
  showZero?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BadgeProps>(), {
  dot: false,
  dotLabel: "有新内容",
  overflow: 99,
  showZero: false,
});

const attrs = useAttrs();
const slots = useSlots();
const hasHost = computed(() => Boolean(slots.default));

const countText = computed(() => {
  if (props.count === undefined) return null;
  if (props.count === 0 && !props.showZero) return null;
  return props.count > props.overflow ? `${props.overflow}+` : String(props.count);
});

const visible = computed(() => props.dot || countText.value !== null);
</script>

<template>
  <template v-if="visible">
    <span v-if="!hasHost" :class="cx('ax-badge', 'ax-badge--inline', attrs.class as string)">
      <span v-if="props.dot" role="img" :aria-label="props.dotLabel" class="ax-badge__dot" />
      <span v-else-if="countText !== null" class="ax-badge__count">{{ countText }}</span>
    </span>
    <span v-else :class="cx('ax-badge', attrs.class as string)">
      <slot />
      <span v-if="props.dot" role="img" :aria-label="props.dotLabel" class="ax-badge__dot" />
      <span v-else-if="countText !== null" class="ax-badge__count">{{ countText }}</span>
    </span>
  </template>
  <slot v-else />
</template>
