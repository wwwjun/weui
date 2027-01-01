<script setup lang="ts">
/**
 * Slider：轨道 2px、已选段 action；滑钮 16px 方形；右侧等宽当前值；
 * 有分档时轨道下显示 12px 刻度（首尾对齐端点）；←/→、Home/End；
 * 点击轨道跳转（吸附最近步长）。v-model:value 受控/非受控两用。
 */
import { computed, ref, useId } from "vue";
import { cx } from "../../utils";

export interface SliderProps {
  /** 最小值，默认 0 */
  min?: number;
  /** 最大值，默认 100 */
  max?: number;
  /** 步长，默认 1 */
  step?: number;
  /** 分档刻度：轨道下 12px 刻度，首尾对齐端点 */
  marks?: number[];
  disabled?: boolean;
  ariaLabel?: string;
  /** 非受控初始值 */
  defaultValue?: number;
}

const props = withDefaults(defineProps<SliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
});
const emit = defineEmits<{ change: [value: number, prev: number] }>();

const model = defineModel<number>("value");
const inner = ref<number | undefined>(props.defaultValue ?? props.min);
const value = computed(() => model.value ?? inner.value ?? props.min);

const trackRef = ref<HTMLElement | null>(null);
const knobRef = ref<HTMLElement | null>(null);
const labelId = useId();

const clamp = (next: number) => Math.min(props.max, Math.max(props.min, next));
const percent = computed(() => ((value.value - props.min) / (props.max - props.min)) * 100);

function move(delta: number) {
  if (props.disabled) return;
  const prev = value.value;
  const next = clamp(prev + delta);
  if (model.value === undefined) inner.value = next;
  else model.value = next;
  emit("change", next, prev);
}

function onKeyDown(event: Event) {
  const kb = event as KeyboardEvent;
  if (props.disabled || kb.defaultPrevented) return;
  switch (kb.key) {
    case "ArrowRight":
    case "ArrowUp":
      kb.preventDefault();
      move(props.step);
      break;
    case "ArrowLeft":
    case "ArrowDown":
      kb.preventDefault();
      move(-props.step);
      break;
    case "Home":
    case "End": {
      kb.preventDefault();
      const prev = value.value;
      const target = kb.key === "Home" ? props.min : props.max;
      if (model.value === undefined) inner.value = target;
      else model.value = target;
      emit("change", target, prev);
      break;
    }
  }
}

// 点击轨道跳转：吸附到最近步长
function handleTrackPointerDown(event: PointerEvent) {
  if (props.disabled) return;
  const track = trackRef.value;
  if (!track) return;
  const rect = track.getBoundingClientRect();
  const ratio = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0;
  const raw = props.min + ratio * (props.max - props.min);
  const prev = value.value;
  const snapped = clamp(Math.round((raw - props.min) / props.step) * props.step + props.min);
  if (model.value === undefined) inner.value = snapped;
  else model.value = snapped;
  emit("change", snapped, prev);
  knobRef.value?.focus();
}
</script>

<template>
  <div :class="cx('ax-slider', { 'ax-slider--disabled': props.disabled }, $attrs.class as string)">
    <div
      :id="labelId"
      ref="trackRef"
      role="slider"
      :aria-label="props.ariaLabel"
      :aria-valuemin="props.min"
      :aria-valuemax="props.max"
      :aria-valuenow="value"
      :aria-disabled="props.disabled || undefined"
      :tabindex="props.disabled ? -1 : 0"
      class="ax-slider__control"
      @keydown="onKeyDown"
      @pointerdown="handleTrackPointerDown"
    >
      <div class="ax-slider__rail" />
      <div class="ax-slider__fill" :style="{ width: `${percent}%` }" />
      <div ref="knobRef" class="ax-slider__knob" :style="{ left: `${percent}%` }" />
    </div>
    <span class="ax-slider__value" aria-hidden="true">{{ value }}</span>
    <div v-if="props.marks !== undefined && props.marks.length > 0" class="ax-slider__marks" aria-hidden="true">
      <span
        v-for="mark in props.marks"
        :key="mark"
        :class="cx('ax-slider__mark', { 'ax-slider__mark--passed': value >= mark })"
        :style="{
          left: `${((mark - props.min) / (props.max - props.min)) * 100}%`,
          transform: mark === props.min ? 'none' : mark === props.max ? 'translateX(-100%)' : 'translateX(-50%)',
        }"
      >
        {{ mark }}
      </span>
    </div>
  </div>
</template>
