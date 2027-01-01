<script setup lang="ts">
/**
 * FloatButton / FAB：48px action 底反色图标方按钮；固定右下、BackTop 上方 56；
 * 五态同 Button；同屏一组一个主操作（组用 FloatButtonGroup）。
 */
import { cx } from "../../utils";

export interface FloatButtonProps {
  /** 无障碍名称必填：悬浮按钮没有可见文字 */
  ariaLabel: string;
  disabled?: boolean;
  /** 显示 8px 圆点徽标（有新内容） */
  dot?: boolean;
  className?: string;
}

const props = withDefaults(defineProps<FloatButtonProps>(), {
  disabled: false,
  dot: false,
  className: undefined,
});

const emit = defineEmits<{ click: [] }>();

function onClick() {
  // jsdom 会向 disabled 按钮派发 click；真实浏览器不会，此处对齐浏览器行为
  if (props.disabled) return;
  emit("click");
}
</script>

<template>
  <button
    type="button"
    :aria-label="props.ariaLabel"
    :disabled="props.disabled"
    :class="cx('ax-floatbutton', 'ax-hit-area', { 'ax-floatbutton--disabled': props.disabled }, props.className)"
    @click="onClick"
  >
    <slot />
    <span v-if="props.dot" aria-hidden="true" class="ax-floatbutton__dot" />
  </button>
</template>
