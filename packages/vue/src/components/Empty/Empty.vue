<script setup lang="ts">
/**
 * Empty · 居中最大宽 320；图形 + 标题 + 说明 + 一个主操作；三类场景均给出口。
 */
import { computed, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";

export type EmptyScene = "no-data" | "no-results" | "no-permission";

const DEFAULT_COPY: Record<EmptyScene, { title: string; description: string }> = {
  "no-data": { title: "暂无数据", description: "这里还没有任何内容" },
  "no-results": { title: "没有找到结果", description: "换个关键词试试，或调整筛选条件" },
  "no-permission": { title: "无访问权限", description: "你没有查看此内容的权限，可向管理员申请" },
};

export interface EmptyProps {
  /** 三类场景决定默认文案与图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁） */
  scene?: EmptyScene;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<EmptyProps>(), { scene: "no-data" });
const attrs = useAttrs();
const slots = useSlots();

const fallback = computed(() => DEFAULT_COPY[props.scene]);
</script>

<template>
  <div :class="cx('ax-empty', attrs.class as string)">
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="ax-empty__figure"
      aria-hidden="true"
      focusable="false"
    >
      <template v-if="props.scene === 'no-data'">
        <path d="M12 6h17l7 7v29H12z" vector-effect="non-scaling-stroke" />
        <path d="M29 6v7h7" vector-effect="non-scaling-stroke" />
        <path d="M17 20h14M17 26h14M17 32h9" vector-effect="non-scaling-stroke" />
      </template>
      <template v-else-if="props.scene === 'no-results'">
        <circle cx="21" cy="21" r="12" vector-effect="non-scaling-stroke" />
        <path d="M30 30l12 12" vector-effect="non-scaling-stroke" />
        <path d="M16 21h10M21 16v10" vector-effect="non-scaling-stroke" />
      </template>
      <template v-else>
        <rect x="12" y="22" width="24" height="19" vector-effect="non-scaling-stroke" />
        <path d="M17 22v-6a7 7 0 0 1 14 0v6" vector-effect="non-scaling-stroke" />
        <circle cx="24" cy="30" r="2.5" fill="currentColor" stroke="none" />
        <path d="M24 32.5V36" vector-effect="non-scaling-stroke" />
      </template>
    </svg>
    <div class="ax-empty__title" role="heading" aria-level="2">
      <slot name="title">{{ fallback.title }}</slot>
    </div>
    <p class="ax-empty__desc"><slot name="description">{{ fallback.description }}</slot></p>
    <div v-if="slots.action" class="ax-empty__action"><slot name="action" /></div>
  </div>
</template>
