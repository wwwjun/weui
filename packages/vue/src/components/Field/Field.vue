<script setup lang="ts">
/**
 * Field · 标签 + 控件 + 帮助 / 错误 / 计数。Input 与 Textarea 共用，本身不渲染控件。
 */
import { cx } from "../../utils";
import type { FieldIds } from "./useFieldA11y";

export interface FieldProps {
  /** 关联控件的 id */
  htmlFor: string;
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 计数：超限时计数转 danger 并加入 aria-describedby */
  count?: { value: number; max: number };
  /** 由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致 */
  ids: FieldIds;
}

const props = withDefaults(defineProps<FieldProps>(), { required: false });
</script>

<template>
  <div :class="cx('ax-field', $attrs.class as string)">
    <label v-if="$slots.label" class="ax-field__label" :for="props.htmlFor">
      <span v-if="props.required" class="ax-field__required" aria-hidden="true">＊</span>
      <slot name="label" />
    </label>
    <slot />
    <div v-if="$slots.error || $slots.helperText || props.count" class="ax-field__row">
      <p v-if="$slots.error" class="ax-field__message ax-field__message--error" :id="props.ids.errorId">
        <slot name="error" />
      </p>
      <p v-else-if="$slots.helperText" class="ax-field__message" :id="props.ids.helperId">
        <slot name="helperText" />
      </p>
      <span
        v-if="props.count"
        :class="cx('ax-field__count', { 'is-over': props.count.value > props.count.max })"
        :id="props.ids.countId"
      >
        {{ props.count.value }} / {{ props.count.max }}
      </span>
    </div>
  </div>
</template>
