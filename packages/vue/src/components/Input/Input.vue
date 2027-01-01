<script setup lang="ts">
/**
 * Input · 受控（v-model）与非受控（defaultValue）均可；showCount 在两种模式下都能读到当前值。
 * variant：underline 下划线（默认，表单）/ contained 方框（容器内的搜索、筛选、工具条）。
 */
import { computed, ref, useAttrs, useId, useSlots } from "vue";
import { cx } from "../../utils";
import type { ControlSize } from "../../types";
import Field from "../Field/Field.vue";
import { useFieldA11y } from "../Field/useFieldA11y";

export interface InputProps {
  size?: ControlSize;
  /** underline 下划线（默认，表单）/ contained 方框（容器内的搜索、筛选、工具条） */
  variant?: "underline" | "contained";
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 有值即错误态：danger 边 + 12px 文案，aria-describedby 指向文案 */
  showCount?: boolean;
  /** 与 showCount 配合：显示「已输入 / maxLength」，超限转 danger */
  maxLength?: number;
  /** 非受控初始值 */
  defaultValue?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<InputProps>(), {
  size: "md",
  variant: "underline",
  required: false,
  showCount: false,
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

// 展示计数时不做原生截断，超限后的错误态才可见
const nativeMaxLength = computed(() => (props.showCount ? undefined : props.maxLength));

const wrap = computed(() => Boolean(slots.label || slots.error || slots.helperText || props.showCount));

/** 透传到原生 input 的属性：class / id / aria-describedby 由组件自己管理 */
const inputAttrs = computed(() => {
  const { class: _class, id: _id, "aria-describedby": _described, ...rest } = attrs;
  return rest;
});

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  if (model.value === undefined) inner.value = value;
  model.value = value;
}
</script>

<template>
  <Field v-if="wrap" :html-for="id" :required="props.required" :count="countInfo" :ids="a11y">
    <template v-if="slots.label" #label><slot name="label" /></template>
    <template v-if="slots.error" #error><slot name="error" /></template>
    <template v-if="slots.helperText" #helperText><slot name="helperText" /></template>
    <div
      :class="
        cx(
          'ax-input-wrap',
          `ax-input-wrap--${props.size}`,
          props.variant === 'contained' && 'ax-input-wrap--contained',
        )
      "
    >
      <span v-if="slots.prefix" class="ax-input__affix ax-input__affix--start" aria-hidden="true">
        <slot name="prefix" />
      </span>
      <input
        v-bind="inputAttrs"
        :id="id"
        :required="props.required"
        :maxlength="nativeMaxLength"
        :value="current"
        :class="
          cx(
            'ax-input',
            `ax-input--${props.size}`,
            {
              'ax-input--contained': props.variant === 'contained',
              'ax-input--with-prefix': Boolean(slots.prefix),
              'ax-input--with-suffix': Boolean(slots.suffix),
            },
            attrs.class as string,
          )
        "
        :aria-invalid="a11y.invalid || undefined"
        :aria-describedby="a11y.describedBy"
        @input="onInput"
      />
      <!-- suffix 可能含交互控件（如清除按钮），不能 aria-hidden -->
      <span v-if="slots.suffix" class="ax-input__affix ax-input__affix--end"><slot name="suffix" /></span>
    </div>
  </Field>
  <div
    v-else
    :class="
      cx('ax-input-wrap', `ax-input-wrap--${props.size}`, props.variant === 'contained' && 'ax-input-wrap--contained')
    "
  >
    <span v-if="slots.prefix" class="ax-input__affix ax-input__affix--start" aria-hidden="true">
      <slot name="prefix" />
    </span>
    <input
      v-bind="inputAttrs"
      :id="id"
      :required="props.required"
      :maxlength="nativeMaxLength"
      :value="current"
      :class="
        cx(
          'ax-input',
          `ax-input--${props.size}`,
          {
            'ax-input--contained': props.variant === 'contained',
            'ax-input--with-prefix': Boolean(slots.prefix),
            'ax-input--with-suffix': Boolean(slots.suffix),
          },
          attrs.class as string,
        )
      "
      :aria-invalid="a11y.invalid || undefined"
      :aria-describedby="a11y.describedBy"
      @input="onInput"
    />
    <span v-if="slots.suffix" class="ax-input__affix ax-input__affix--end"><slot name="suffix" /></span>
  </div>
</template>
