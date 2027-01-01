<script setup lang="ts">
/**
 * Button · 主 / 次 / 文字 / 危险四变体；五态 + loading；加载保留原宽。
 * 传入 aria-label 且没有默认插槽内容时自动成为图标按钮（与高度等宽的方形）。
 */
import { computed, useAttrs, useId, useSlots } from "vue";
import Spinner from "../Spinner/Spinner.vue";
import { cx } from "../../utils";
import type { ControlSize } from "../../types";

export interface ButtonProps {
  /** 主 / 次 / 文字 / 危险，默认 secondary */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: ControlSize;
  /** 默认 button，避免在表单里误触发提交 */
  type?: "button" | "submit" | "reset";
  /** 虚线边框，用于「添加」类轻操作 */
  dashed?: boolean;
  /** 整行按钮，仅用于表单提交与空状态引导 */
  block?: boolean;
  /** 加载态：保留原宽、aria-busy、不响应点击 */
  loading?: boolean;
  /** 加载态提供给屏幕阅读器的文案 */
  loadingLabel?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: "secondary",
  size: "md",
  type: "button",
  dashed: false,
  block: false,
  loading: false,
  loadingLabel: "加载中",
});

const attrs = useAttrs();
const slots = useSlots();
const autoId = useId();

const iconOnly = computed(() => !slots.default && Boolean(attrs["aria-label"]));
// 名称固定取自文字节点：加载态追加的播报文案不会改变按钮的可访问名称
const labelledBy = computed(() =>
  !iconOnly.value && !attrs["aria-label"] && !attrs["aria-labelledby"] ? autoId : undefined,
);

/** class / onClick 由组件接管：class 参与拼接，onClick 需要过加载态守卫 */
const buttonAttrs = computed(() => {
  const { class: _class, onClick: _onClick, ...rest } = attrs;
  return rest;
});

function handleClick(event: MouseEvent) {
  // 加载态不响应点击（样式层已 pointer-events: none，这里兜底）
  if (props.loading) return;
  const handler = attrs.onClick as ((e: MouseEvent) => void) | undefined;
  handler?.(event);
}
</script>

<template>
  <button
    v-bind="buttonAttrs"
    :type="props.type"
    :class="
      cx(
        'ax-button',
        'ax-hit-area',
        `ax-button--${props.variant}`,
        `ax-button--${props.size}`,
        {
          'ax-button--dashed': props.dashed,
          'ax-button--block': props.block,
          'ax-button--icon-only': iconOnly,
          'is-loading': props.loading,
        },
        attrs.class as string,
      )
    "
    :aria-busy="props.loading || undefined"
    :aria-labelledby="labelledBy"
    @click="handleClick"
  >
    <span v-if="iconOnly" class="ax-button__icon" aria-hidden="true"><slot name="icon" /></span>
    <template v-else>
      <span v-if="$slots.icon" class="ax-button__icon" aria-hidden="true"><slot name="icon" /></span>
      <span class="ax-button__label" :id="labelledBy"><slot /></span>
      <span v-if="$slots.iconAfter" class="ax-button__icon" aria-hidden="true"><slot name="iconAfter" /></span>
    </template>
    <template v-if="props.loading">
      <span class="ax-button__spinner" aria-hidden="true"><Spinner size="sm" /></span>
      <span class="ax-visually-hidden" role="status">{{ props.loadingLabel }}</span>
    </template>
  </button>
</template>
