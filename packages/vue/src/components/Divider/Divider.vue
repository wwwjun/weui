<script setup lang="ts">
/**
 * Divider · 无文字时是装饰性分隔（role=separator）。
 * 带文字时不加 role：separator 的子内容对辅助技术是隐藏的，那样文字会读不出来。
 */
import { computed, useSlots } from "vue";
import { cx } from "../../utils";

export interface DividerProps {
  /** 水平（默认）或竖直；竖直在 flex / grid 容器内随容器拉伸 */
  orientation?: "horizontal" | "vertical";
  /** 虚线，仅用于次要分节 */
  dashed?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DividerProps>(), { orientation: "horizontal", dashed: false });
const slots = useSlots();

const vertical = computed(() => props.orientation === "vertical");
const hasText = computed(() => !vertical.value && Boolean(slots.default));
</script>

<template>
  <div
    v-bind="$attrs"
    :role="hasText ? undefined : 'separator'"
    :aria-orientation="vertical ? 'vertical' : undefined"
    :class="
      cx(
        'ax-divider',
        { 'ax-divider--vertical': vertical, 'ax-divider--dashed': props.dashed && !vertical },
        $attrs.class as string,
      )
    "
  >
    <span v-if="hasText" class="ax-divider__text"><slot /></span>
  </div>
</template>
