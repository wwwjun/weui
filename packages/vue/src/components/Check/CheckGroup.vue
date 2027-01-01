<script setup lang="ts">
/**
 * CheckGroup · Checkbox / Radio 的分组容器：role=group + 可访问名称。
 * 可访问名称统一由 label 提供，所以不开放 aria-label / aria-labelledby。
 */
import { computed, useAttrs, useId, useSlots } from "vue";
import { cx } from "../../utils";

export interface CheckGroupProps {
  /** 横排（默认，间距 20）或竖排 */
  orientation?: "horizontal" | "vertical";
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckGroupProps>(), { orientation: "horizontal" });
const attrs = useAttrs();
const slots = useSlots();

const labelId = useId();
// 字符串 label 直接挂 aria-label；非字符串（节点 / 插槽）走隐藏 span + aria-labelledby
const isStringLabel = computed(() => typeof attrs.label === "string");
const hasLabel = computed(() => Boolean(attrs.label) || Boolean(slots.label));
const labelledBy = computed(() =>
  hasLabel.value && !isStringLabel.value && !attrs["aria-labelledby"] ? labelId : undefined,
);

const role = computed(() => (attrs.role as string) ?? "group");
</script>

<template>
  <div
    v-bind="attrs"
    :role="role"
    :aria-label="isStringLabel ? (attrs.label as string) : undefined"
    :aria-labelledby="labelledBy"
    :class="
      cx('ax-check-group', { 'ax-check-group--vertical': props.orientation === 'vertical' }, attrs.class as string)
    "
  >
    <span v-if="labelledBy" :id="labelledBy" class="ax-visually-hidden"><slot name="label" /></span>
    <slot />
  </div>
</template>
