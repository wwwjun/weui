<script setup lang="ts">
/**
 * Rate：5 个线性图形 + 文字结果（如 `4.0 / 5`）；选中 action（实心填充，未选空心轮廓，
 * 不只靠颜色）；←/→ 调整评分，焦点随值移动；悬停预览。v-model:value 受控/非受控两用。
 */
import { computed, ref, useAttrs } from "vue";
import { cx } from "../../utils";

export interface RateProps {
  /** 可访问名称 */
  ariaLabel?: string;
  /** 自定义文字结果渲染；默认 `4.0 / 5` 等宽 */
  renderText?: (value: number, max: number) => string;
  /** 星数，默认 5 */
  max?: number;
  /** 只读展示 */
  readOnly?: boolean;
  /** 非受控初始评分 */
  defaultValue?: number;
}

const props = withDefaults(defineProps<RateProps>(), { max: 5, readOnly: false });
const attrs = useAttrs();

const emit = defineEmits<{ change: [value: number, prev: number] }>();

const model = defineModel<number>("value");
const inner = ref<number | undefined>(props.defaultValue ?? 0);
const current = computed(() => model.value ?? inner.value ?? 0);

/** 悬停预览：划过到第 n 颗时预览 n 星，离开恢复实际值 */
const hovered = ref<number | null>(null);
const shown = computed(() => hovered.value ?? current.value);
const text = computed(() =>
  props.renderText ? props.renderText(shown.value, props.max) : `${shown.value.toFixed(1)} / ${props.max}`,
);

const starsRef = ref<HTMLElement | null>(null);

function focusStar(star: number) {
  const stars = starsRef.value?.querySelectorAll<HTMLElement>(".ax-rate__star");
  stars?.[Math.min(Math.max(star - 1, 0), props.max - 1)]?.focus();
}

function setValue(next: number) {
  const prev = current.value;
  if (prev === next) return;
  if (model.value === undefined) inner.value = next;
  else model.value = next;
  emit("change", next, prev);
}

function adjust(delta: number) {
  const next = Math.min(props.max, Math.max(0, current.value + delta));
  setValue(next);
  focusStar(next);
}

function onKeyDown(event: Event) {
  const kb = event as KeyboardEvent;
  if (props.readOnly || kb.defaultPrevented) return;
  switch (kb.key) {
    case "ArrowRight":
    case "ArrowUp":
      kb.preventDefault();
      adjust(1);
      break;
    case "ArrowLeft":
    case "ArrowDown":
      kb.preventDefault();
      adjust(-1);
      break;
    case "Home":
      kb.preventDefault();
      setValue(0);
      break;
    case "End":
      kb.preventDefault();
      setValue(props.max);
      focusStar(props.max);
      break;
    // 星上的 Enter/Space 由按钮 click 处理
  }
}

const starList = Array.from({ length: props.max }, (_, index) => index + 1);
</script>

<template>
  <div :class="cx('ax-rate', attrs.class as string)">
    <div
      ref="starsRef"
      :role="props.readOnly ? 'img' : 'radiogroup'"
      :aria-label="props.ariaLabel ?? (props.readOnly ? `评分 ${text}` : '评分')"
      :aria-valuenow="props.readOnly ? current : undefined"
      class="ax-rate__stars"
      @keydown="onKeyDown"
      @mouseleave="hovered = null"
    >
      <template v-for="star in starList" :key="star">
        <span
          v-if="props.readOnly"
          data-testid="ax-rate-star"
          :class="
            cx(
              'ax-rate__star',
              'ax-rate__star--readonly',
              { 'ax-rate__star--filled': shown >= star },
            )
          "
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="ax-rate__star-svg">
            <path
              d="M12 3.5l2.6 5.6 6.1 0.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-0.8z"
              :fill="shown >= star ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="1"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <button
          v-else
          type="button"
          role="radio"
          :aria-checked="current === star"
          :aria-label="`${star} 星`"
          :tabindex="current === star ? 0 : -1"
          data-testid="ax-rate-star"
          :class="cx('ax-rate__star', { 'ax-rate__star--filled': shown >= star })"
          @click="setValue(star)"
          @mouseenter="hovered = star"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="ax-rate__star-svg">
            <path
              d="M12 3.5l2.6 5.6 6.1 0.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-0.8z"
              :fill="shown >= star ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="1"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </template>
    </div>
    <span class="ax-rate__text">{{ text }}</span>
  </div>
</template>
