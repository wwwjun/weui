<script setup lang="ts">
/**
 * InputNumber：输入 + 步进按钮（32px，边界禁用）；步长 / 精度 / 范围可见；数字等宽。
 * v-model:value 受控/非受控两用；attrs 透传到 input（type 固定 text + inputMode decimal）。
 */
import { computed, ref, useAttrs, useId, type InputHTMLAttributes } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";
import { clampNumber, numberBounds } from "@weui-skill/core";

export interface InputNumberProps {
  /** 步长，默认 1 */
  step?: number;
  /** 精度（小数位数），默认 0 */
  precision?: number;
  /** 最小值（边界禁用） */
  min?: number;
  /** 最大值（边界禁用） */
  max?: number;
  disabled?: boolean;
  label?: string;
  error?: string;
  helperText?: string;
  /** 非受控初始值 */
  defaultValue?: number;
}

const props = withDefaults(defineProps<InputNumberProps>(), { step: 1, precision: 0, disabled: false });
const attrs = useAttrs() as InputHTMLAttributes;

const emit = defineEmits<{ change: [value: number | undefined] }>();

const model = defineModel<number>("value");

const ownId = useId();
const inputId = computed(() => ((attrs.id as string | undefined) ?? ownId) as string);

function clamp(next: number) {
  return clampNumber(next, { min: props.min, max: props.max, precision: props.precision });
}

const inner = ref<number | undefined>(props.defaultValue);
const controlled = computed(() => model.value !== undefined);
const current = computed(() => (controlled.value ? model.value : inner.value));
const shown = computed(() => (current.value !== undefined ? clamp(current.value).toFixed(props.precision) : ""));

function commit(raw: string) {
  if (raw.trim() === "") {
    if (!controlled.value) inner.value = undefined;
    emit("change", undefined);
    return;
  }
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) return;
  if (!controlled.value) inner.value = clamp(parsed);
  emit("change", clamp(parsed));
}

function bump(delta: number) {
  const next = clamp((current.value ?? 0) + delta);
  if (!controlled.value) inner.value = next;
  else model.value = next;
  emit("change", next);
}

const bounds = computed(() => numberBounds(current.value, props.min, props.max));
const atMin = computed(() => bounds.value.atMin);
const atMax = computed(() => bounds.value.atMax);

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "ArrowUp") {
    event.preventDefault();
    if (!props.disabled) bump(props.step);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    if (!props.disabled) bump(-props.step);
  }
  (attrs as { onKeyDown?: (event: KeyboardEvent) => void }).onKeyDown?.(event);
}

const { class: _class, id: _id, onKeyDown: _onKeyDown, style: _style, ...inputAttrs } = attrs as Record<string, unknown>;
</script>

<template>
  <span :class="cx('ax-input-number', $attrs.class as string)">
    <label v-if="props.label" class="ax-input-number__label" :for="inputId">{{ props.label }}</label>
    <span class="ax-input-number__group">
      <input
        v-bind="inputAttrs"
        :id="inputId"
        :value="shown"
        type="text"
        inputmode="decimal"
        class="ax-input-number__input"
        :disabled="props.disabled"
        :aria-invalid="props.error !== undefined || undefined"
        @blur="commit(($event.target as HTMLInputElement).value)"
        @keydown="onKeyDown"
      />
      <span class="ax-input-number__steppers">
        <button
          type="button"
          class="ax-input-number__step"
          aria-label="增加"
          :disabled="props.disabled || atMax"
          @click="bump(props.step)"
        >
          <Icon name="plus" size="sm" />
        </button>
        <button
          type="button"
          class="ax-input-number__step"
          aria-label="减少"
          :disabled="props.disabled || atMin"
          @click="bump(-props.step)"
        >
          <Icon name="minus" size="sm" />
        </button>
      </span>
    </span>
    <span v-if="props.error !== undefined" class="ax-input-number__error" role="alert">{{ props.error }}</span>
    <span v-else-if="props.helperText !== undefined" class="ax-input-number__helper">{{ props.helperText }}</span>
  </span>
</template>
