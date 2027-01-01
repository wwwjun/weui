<script setup lang="ts">
/**
 * Textarea · 最小 3 行，仅纵向拉伸。
 * 注意：showCount 时不把 maxLength 交给原生截断，否则用户看不到超限后的错误态。
 */
import { computed, ref, useAttrs, useId, useSlots } from "vue";
import { cx } from "../../utils";
import Field from "../Field/Field.vue";
import { useFieldA11y } from "../Field/useFieldA11y";

export interface TextareaProps {
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 显示计数，超限转 danger 并进入错误态 */
  showCount?: boolean;
  /** 与 showCount 配合：显示「已输入 / maxLength」，超限转 danger */
  maxLength?: number;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 行数，默认 3 */
  rows?: number | string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TextareaProps>(), {
  required: false,
  showCount: false,
  rows: 3,
});

const attrs = useAttrs();
const slots = useSlots();
const model = defineModel<string>();

const autoId = useId();
const id = (attrs.id as string) ?? autoId;

// 非受控时在本地跟随输入，供计数使用
const inner = ref(typeof props.defaultValue === "string" ? props.defaultValue : "");
const current = computed(() => model.value ?? inner.value);
const over = computed(() => props.showCount && props.maxLength !== undefined && current.value.length > props.maxLength);

const a11y = useFieldA11y({
  error: computed(() => Boolean(slots.error)),
  helperText: computed(() => Boolean(slots.helperText)),
  over,
  extraDescribedBy: computed(() => attrs["aria-describedby"] as string | undefined),
});

const countInfo = computed(() =>
  props.showCount && props.maxLength !== undefined ? { value: current.value.length, max: props.maxLength } : undefined,
);

const nativeMaxLength = computed(() => (props.showCount ? undefined : props.maxLength));

const wrap = computed(() => Boolean(slots.label || slots.error || slots.helperText || props.showCount));

const textareaAttrs = computed(() => {
  const { class: _class, id: _id, "aria-describedby": _described, ...rest } = attrs;
  return rest;
});

function onInput(event: Event) {
  const value = (event.target as HTMLTextAreaElement).value;
  if (model.value === undefined) inner.value = value;
  model.value = value;
}
</script>

<template>
  <Field v-if="wrap" :html-for="id" :required="props.required" :count="countInfo" :ids="a11y">
    <template v-if="slots.label" #label><slot name="label" /></template>
    <template v-if="slots.error" #error><slot name="error" /></template>
    <template v-if="slots.helperText" #helperText><slot name="helperText" /></template>
    <textarea
      v-bind="textareaAttrs"
      :id="id"
      :required="props.required"
      :rows="props.rows"
      :maxlength="nativeMaxLength"
      :value="current"
      :class="cx('ax-textarea', attrs.class as string)"
      :aria-invalid="a11y.invalid || undefined"
      :aria-describedby="a11y.describedBy"
      @input="onInput"
    />
  </Field>
  <textarea
    v-else
    v-bind="textareaAttrs"
    :id="id"
    :required="props.required"
    :rows="props.rows"
    :maxlength="nativeMaxLength"
    :value="current"
    :class="cx('ax-textarea', attrs.class as string)"
    :aria-invalid="a11y.invalid || undefined"
    :aria-describedby="a11y.describedBy"
    @input="onInput"
  />
</template>
