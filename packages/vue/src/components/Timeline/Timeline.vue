<script setup lang="ts">
/**
 * Timeline · 1px 竖线 + 节点；完成 / 进行中 / 待办三态，不只靠颜色：
 * 完成 = 实心节点、进行中 = 空心节点带中点、待办 = 空节点；时间戳 12px 等宽。
 */
import { cx } from "../../utils";

export type TimelineStatus = "finish" | "process" | "wait";

export interface TimelineItem {
  key: string;
  title: string;
  description?: string;
  /** 时间戳：12px 等宽 */
  time?: string;
  status?: TimelineStatus;
}

export interface TimelineProps {
  items: TimelineItem[];
}

const props = defineProps<TimelineProps>();
</script>

<template>
  <ul :class="cx('ax-timeline', $attrs.class as string)" aria-label="时间线">
    <li
      v-for="item in props.items"
      :key="item.key"
      :class="cx('ax-timeline__item', item.status && `ax-timeline__item--${item.status}`)"
    >
      <span class="ax-timeline__node" aria-hidden="true" />
      <div class="ax-timeline__content">
        <div class="ax-timeline__title">{{ item.title }}</div>
        <div v-if="item.description !== undefined" class="ax-timeline__desc">{{ item.description }}</div>
        <span v-if="item.time !== undefined" class="ax-timeline__time">{{ item.time }}</span>
      </div>
    </li>
  </ul>
</template>
