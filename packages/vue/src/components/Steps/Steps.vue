<script setup lang="ts">
/**
 * Steps · 序号宋体 14、节点 20px 细边圆；完成段 action；
 * 当前 aria-current="step"；错误步节点与文字转 danger（空心）；> 4 步转纵向。
 */
import { computed } from "vue";
import { cx } from "../../utils";

export type StepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  key: string;
  title: string;
  description?: string;
  /** 显式指定状态；缺省按 current 推导（之前 finish、当前 process、之后 wait） */
  status?: StepStatus;
}

export interface StepsProps {
  items: StepItem[];
  /** 当前步索引（从 0 起），用于推导未显式指定状态的项 */
  current?: number;
  /** 排列方向；缺省时超过 4 步自动转纵向 */
  direction?: "horizontal" | "vertical";
}

const props = withDefaults(defineProps<StepsProps>(), { current: 0 });

const resolved = computed(() => props.direction ?? (props.items.length > 4 ? "vertical" : "horizontal"));

function statusOf(item: StepItem, index: number): StepStatus {
  if (item.status) return item.status;
  if (index < props.current) return "finish";
  if (index === props.current) return "process";
  return "wait";
}
</script>

<template>
  <ol
    :class="cx('ax-steps', resolved === 'vertical' && 'ax-steps--vertical', $attrs.class as string)"
    aria-label="步骤"
  >
    <li
      v-for="(item, index) in props.items"
      :key="item.key"
      :aria-current="statusOf(item, index) === 'process' ? 'step' : undefined"
      :class="cx('ax-steps__item', `ax-steps__item--${statusOf(item, index)}`)"
    >
      <span class="ax-steps__node" aria-hidden="true">{{ index + 1 }}</span>
      <div class="ax-steps__text">
        <div class="ax-steps__title">{{ item.title }}</div>
        <div v-if="item.description !== undefined" class="ax-steps__desc">{{ item.description }}</div>
      </div>
    </li>
  </ol>
</template>
