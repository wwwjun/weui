<script setup lang="ts">
/**
 * Statistic · 数值 28 等宽；趋势必须带「上升 / 下降」文字，不只靠颜色与箭头。
 */
import { computed } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";

export interface StatisticProps {
  /** 数值；传 number 时按 precision 格式化 */
  value?: number | string;
  /** 数值小数位（value 为 number 时生效） */
  precision?: number;
  /** 趋势方向；趋势必须带「上升 / 下降」文字 */
  trend?: "up" | "down";
  /** 趋势文字，缺省按方向取「上升 / 下降」 */
  trendText?: string;
}

const props = defineProps<StatisticProps>();

const shown = computed(() =>
  typeof props.value === "number" && props.precision !== undefined ? props.value.toFixed(props.precision) : props.value,
);
const defaultTrendText = computed(() => (props.trend === "up" ? "上升" : props.trend === "down" ? "下降" : undefined));
</script>

<template>
  <div :class="cx('ax-statistic', $attrs.class as string)">
    <div v-if="$slots.title" class="ax-statistic__title"><slot name="title" /></div>
    <div class="ax-statistic__row">
      <span class="ax-statistic__value">{{ shown }}</span>
      <span v-if="$slots.suffix" class="ax-statistic__suffix"><slot name="suffix" /></span>
      <span v-if="props.trend !== undefined" class="ax-statistic__trend">
        <Icon :name="props.trend === 'up' ? 'up' : 'down'" size="sm" aria-hidden="true" />
        {{ props.trendText ?? defaultTrendText }}
      </span>
    </div>
  </div>
</template>
