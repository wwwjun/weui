<script setup lang="ts">
/**
 * Result · 居中最大宽 480；48px 1px 线描状态图形 + 标题 22 + 说明 14；
 * 成功（✓ action 圆环）/ 失败（✕ danger）/ 404（等宽大字）/ 无权限（挂锁）；
 * 每类给主 + 次两个操作，纵向排列时 1px 线分隔。
 */
import { computed, useSlots } from "vue";
import { cx } from "../../utils";

export type ResultStatus = "success" | "error" | "404" | "no-permission";

const DEFAULT_TITLE: Record<ResultStatus, string> = {
  success: "操作成功",
  error: "操作失败",
  "404": "页面不存在",
  "no-permission": "无访问权限",
};

export interface ResultProps {
  status: ResultStatus;
  /** 操作纵向堆叠（默认横向） */
  stacked?: boolean;
}

const props = defineProps<ResultProps>();
const slots = useSlots();

const fallbackTitle = computed(() => DEFAULT_TITLE[props.status]);
const hasActions = computed(() => Boolean(slots.primaryAction || slots.secondaryAction));
</script>

<template>
  <div :class="cx('ax-result', `ax-result--${props.status}`, $attrs.class as string)">
    <span v-if="props.status === '404'" class="ax-result__code">404</span>
    <svg
      v-else
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="ax-result__figure"
      aria-hidden="true"
      focusable="false"
    >
      <template v-if="props.status === 'success'">
        <circle cx="24" cy="24" r="17" vector-effect="non-scaling-stroke" />
        <path d="M16 24.5l6 6 10-11" vector-effect="non-scaling-stroke" />
      </template>
      <template v-else-if="props.status === 'error'">
        <circle cx="24" cy="24" r="17" vector-effect="non-scaling-stroke" />
        <path d="M17 17l14 14M31 17L17 31" vector-effect="non-scaling-stroke" />
      </template>
      <template v-else>
        <rect x="12" y="22" width="24" height="19" vector-effect="non-scaling-stroke" />
        <path d="M17 22v-6a7 7 0 0 1 14 0v6" vector-effect="non-scaling-stroke" />
        <circle cx="24" cy="30" r="2.5" fill="currentColor" stroke="none" />
        <path d="M24 32.5V36" vector-effect="non-scaling-stroke" />
      </template>
    </svg>
    <div class="ax-result__title" role="heading" aria-level="1">
      <slot name="title">{{ fallbackTitle }}</slot>
    </div>
    <p v-if="$slots.description" class="ax-result__desc"><slot name="description" /></p>
    <div v-if="hasActions" :class="cx('ax-result__actions', props.stacked && 'ax-result__actions--stacked')">
      <div v-if="slots.primaryAction" class="ax-result__action"><slot name="primaryAction" /></div>
      <div v-if="slots.secondaryAction" class="ax-result__action"><slot name="secondaryAction" /></div>
    </div>
  </div>
</template>
