<script setup lang="ts">
/**
 * Checkbox · 原生 input 即可见控件，整行 label 可点（点击区高度 ≥ 44）。
 * v-model 绑定布尔值；indeterminate 经 Vue 的 DOM 属性绑定写原生 indeterminate（辅助技术读作 mixed）。
 */
import { cx } from "../../utils";

export interface CheckboxProps {
  /** 半选：通过原生 indeterminate 暴露（读作 mixed） */
  indeterminate?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckboxProps>(), { indeterminate: false });
const model = defineModel<boolean>();

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked;
}
</script>

<template>
  <label :class="cx('ax-check', 'ax-check--checkbox', $attrs.class as string)">
    <input
      v-bind="{ ...$attrs, class: undefined }"
      type="checkbox"
      class="ax-check__input"
      :indeterminate="props.indeterminate"
      :checked="model"
      @change="onChange"
    />
    <span v-if="$slots.default" class="ax-check__label"><slot /></span>
  </label>
</template>
