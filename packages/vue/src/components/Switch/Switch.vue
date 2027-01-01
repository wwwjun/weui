<script setup lang="ts">
/**
 * Switch · 原生 checkbox + role="switch"，因此空格键切换、label 关联都是原生行为；
 * 滑钮位置是状态的第二信号，不只靠颜色。
 * 带文字时轨道为真实 DOM（grid 叠放两段文字），宽度自动适应较长一侧。
 * 规范要求开关必须有可见标签，所以默认插槽必须提供标签文字。
 */
import { computed } from "vue";
import { cx } from "../../utils";

export interface SwitchProps {
  /** 轨道内「开」的文字；与 offText 成对使用 */
  onText?: string;
  /** 轨道内「关」的文字；与 onText 成对使用 */
  offText?: string;
}

defineOptions({ inheritAttrs: false });

const props = defineProps<SwitchProps>();
const model = defineModel<boolean>();

const hasText = computed(() => props.onText !== undefined || props.offText !== undefined);

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked;
}
</script>

<template>
  <label :class="cx('ax-switch', $attrs.class as string)">
    <input
      v-bind="{ ...$attrs, class: undefined }"
      type="checkbox"
      role="switch"
      class="ax-switch__input"
      :checked="model"
      @change="onChange"
    />
    <span :class="cx('ax-switch__track', hasText && 'ax-switch__track--text')" aria-hidden="true">
      <template v-if="hasText">
        <span class="ax-switch__text ax-switch__text--on">{{ props.onText }}</span>
        <span class="ax-switch__text ax-switch__text--off">{{ props.offText }}</span>
      </template>
      <span class="ax-switch__knob" />
    </span>
    <span class="ax-switch__label"><slot /></span>
  </label>
</template>
