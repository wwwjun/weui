<script setup lang="ts">
/**
 * Segmented：2–5 项同宽，1px 边容器，2px 圆角；选中 action 填充 + on-action；
 * 左右键切换（roving tabindex）。v-model:value 受控/非受控两用。
 */
import { computed, ref, useId } from "vue";
import { useRovingFocus } from "../_hooks";
import { cx } from "../../utils";

export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SegmentedProps {
  /** 2–5 项；超出改用 Select */
  options: SegmentedOption[];
  /** 可访问名称 */
  ariaLabel?: string;
  /** 非受控初始值；缺省取第一项 */
  defaultValue?: string;
}

const props = defineProps<SegmentedProps>();
const emit = defineEmits<{ change: [value: string, prev: string] }>();

const model = defineModel<string>("value");
const inner = ref<string | undefined>(props.defaultValue ?? props.options[0]?.value);
const value = computed(() => model.value ?? inner.value ?? props.options[0]?.value ?? "");

function select(next: string) {
  const prev = value.value;
  if (prev === next) return;
  if (model.value === undefined) inner.value = next;
  else model.value = next;
  emit("change", next, prev);
}

const baseId = useId();
const roving = useRovingFocus({ itemSelector: ".ax-segmented__item", orientation: "horizontal" });

function onKeyDown(event: Event) {
  roving.onKeyDown(event);
  // Enter/Space 选中由 button 天生 click 处理
}
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="props.ariaLabel"
    :class="cx('ax-segmented', $attrs.class as string)"
    @keydown="onKeyDown"
  >
    <button
      v-for="option in props.options"
      :id="`ax-segmented-${baseId}-${option.value}`"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="value === option.value"
      :tabindex="value === option.value ? 0 : -1"
      :class="
        cx('ax-segmented__item', { 'ax-segmented__item--selected': value === option.value })
      "
      :disabled="option.disabled"
      @click="select(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
