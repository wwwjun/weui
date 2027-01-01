<script setup lang="ts">
/** 悬浮按钮组：同屏 ≤ 1 组，纵向堆叠在固定角落，组内只有一个主操作 */
import { cx } from "../../utils";

export interface FloatButtonGroupProps {
  className?: string;
}

const props = defineProps<FloatButtonGroupProps>();
</script>

<template>
  <div :class="cx('ax-floatbutton-group', props.className)">
    <slot />
  </div>
</template>
