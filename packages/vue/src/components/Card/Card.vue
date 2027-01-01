<script setup lang="ts">
/**
 * Card · 1px 边 + 2px 圆角 + surface，不投影；整卡可点时须可聚焦（role=button + Enter/Space 触发）。
 */
import { computed, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";

export type CardPad = "sm" | "md" | "lg";
/** 操作行布局：start 左对齐（默认）/ between 两端对齐 / equal 均分且带 1px 竖线分隔 */
export type CardActionsLayout = "start" | "between" | "equal";

export interface CardProps {
  /** 内边距档位：sm 20 / md 24 / lg 48，默认 md */
  pad?: CardPad;
  /** 操作行布局，默认 start */
  actionsLayout?: CardActionsLayout;
  /** 操作行最多渲染 3 个（由 #actions 插槽提供） */
  maxActions?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CardProps>(), { pad: "md", actionsLayout: "start", maxActions: 3 });
const attrs = useAttrs();
const slots = useSlots();

const clickable = computed(() => typeof attrs.onClick === "function");
const hasHead = computed(() => Boolean(slots.title || slots.extra));
const hasActions = computed(() => Boolean(slots.actions));

/** class / onClick 由组件接管：class 参与拼接，onClick 需要统一走 keyboard 与 click 两条路径 */
const cardAttrs = computed(() => {
  const { class: _class, onClick: _onClick, ...rest } = attrs;
  return rest;
});

function onKeyDown(event: KeyboardEvent) {
  if (!clickable.value) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    (attrs.onClick as (e: KeyboardEvent) => void)(event);
  }
}

function onCardClick(event: MouseEvent) {
  if (clickable.value) (attrs.onClick as (e: MouseEvent) => void)(event);
}
</script>

<template>
  <div
    v-bind="cardAttrs"
    :class="cx('ax-card', clickable && 'ax-card--clickable', $attrs.class as string)"
    :role="clickable ? 'button' : undefined"
    :tabindex="clickable ? 0 : undefined"
    @click="onCardClick"
    @keydown="onKeyDown"
  >
    <div v-if="slots.cover" class="ax-card__cover"><slot name="cover" /></div>
    <div :class="cx('ax-card__body', props.pad !== 'md' && `ax-card__body--${props.pad}`)">
      <div v-if="hasHead" class="ax-card__head">
        <h3 v-if="slots.title" class="ax-card__title"><slot name="title" /></h3>
        <div v-if="slots.extra" class="ax-card__extra"><slot name="extra" /></div>
      </div>
      <div v-if="$slots.default" class="ax-card__text"><slot /></div>
    </div>
    <div v-if="hasActions" :class="cx('ax-card__actions', props.actionsLayout !== 'start' && `ax-card__actions--${props.actionsLayout}`)">
      <span v-for="(action, index) in slots.actions?.().slice(0, props.maxActions) ?? []" :key="index">
        <component :is="action" />
      </span>
    </div>
  </div>
</template>
