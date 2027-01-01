<script setup lang="ts">
/**
 * Radio · 同一 v-model 的单选项为一组：v-model 绑定组内当前选中值，value 为本项取值。
 * 原生 input 即可见控件，整行 label 可点（点击区高度 ≥ 44）。
 */
import { computed } from "vue";
import { cx } from "../../utils";

export interface RadioProps {
  /** 本项取值；v-model 绑定组内当前选中值 */
  value?: string | number | boolean;
}

defineOptions({ inheritAttrs: false });

const props = defineProps<RadioProps>();
const model = defineModel<string | number | boolean>();

const checked = computed(() => model.value !== undefined && model.value === props.value);

function onChange(event: Event) {
  if ((event.target as HTMLInputElement).checked) model.value = props.value;
}
</script>

<template>
  <label :class="cx('ax-check', 'ax-check--radio', $attrs.class as string)">
    <input
      v-bind="{ ...$attrs, class: undefined }"
      type="radio"
      class="ax-check__input"
      :value="props.value"
      :checked="checked"
      @change="onChange"
    />
    <span v-if="$slots.default" class="ax-check__label"><slot /></span>
  </label>
</template>
