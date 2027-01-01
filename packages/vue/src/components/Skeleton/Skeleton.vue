<script setup lang="ts">
/**
 * Skeleton · 块高 12 / 16，surface-muted，0 圆角；透明度 0.6→1 循环 1.2s；
 * 组合骨架 = 40px 圆头像 + 标题 + 两行。建议仅在加载预计 > 1s 时出现；
 * 挂载骨架时容器应带 aria-busy="true"。
 */
import { computed } from "vue";
import { cx } from "../../utils";

export interface SkeletonProps {
  /** 文本块行数，默认 3 */
  lines?: number;
  /** 组合骨架：40px 圆头像 + 标题 + 两行（忽略 lines） */
  avatar?: boolean;
  /** 可访问名称 */
  label?: string;
}

const props = withDefaults(defineProps<SkeletonProps>(), { lines: 3, avatar: false, label: "加载中" });

const blocks = computed(() => (props.avatar ? null : Array.from({ length: Math.max(1, props.lines) }, (_, i) => i)));
</script>

<template>
  <div role="status" :aria-label="props.label" :class="cx('ax-skeleton', props.avatar && 'ax-skeleton--avatar', $attrs.class as string)">
    <template v-if="props.avatar">
      <span class="ax-skeleton__avatar" aria-hidden="true" />
      <div class="ax-skeleton__body" aria-hidden="true">
        <span class="ax-skeleton__block ax-skeleton__block--md ax-skeleton__block--title" />
        <span class="ax-skeleton__block" />
        <span class="ax-skeleton__block ax-skeleton__block--last" />
      </div>
    </template>
    <div v-else class="ax-skeleton__body" aria-hidden="true">
      <span
        v-for="i in blocks"
        :key="i"
        :class="
          cx(
            'ax-skeleton__block',
            i === 0 && 'ax-skeleton__block--md',
            i === blocks!.length - 1 && blocks!.length > 1 && 'ax-skeleton__block--last',
          )
        "
      />
    </div>
  </div>
</template>
