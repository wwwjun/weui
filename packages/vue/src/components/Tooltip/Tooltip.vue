<script setup lang="ts">
/**
 * Tooltip：墨色底（action）+ on-action 字、2px 圆角、内边距 8×12、12px、最大宽 240、
 * 底部 4px 箭头；悬停或聚焦显示；aria-describedby + role="tooltip"。
 * 触发器经默认插槽提供，外层包裹的 span 负责悬停 / 聚焦事件与 aria-describedby。
 */
import { computed, onBeforeUnmount, ref, useAttrs } from "vue";
import { useFloating } from "../_floating";
import { cx } from "../../utils";
import { useId } from "vue";

export interface TooltipProps {
  /** 提示文案 */
  title: string;
  /** 首选位置，默认 top-center（箭头在提示底部） */
  placement?: "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TooltipProps>(), { placement: "top" });
const attrs = useAttrs();

const model = defineModel<boolean>("open");
const innerOpen = ref(false);
const open = computed(() => model.value ?? innerOpen.value);

function setOpen(next: boolean) {
  if (model.value === undefined) innerOpen.value = next;
  else model.value = next;
}

const id = useId();
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

/** 延迟隐藏计时器：从触发器移向提示框的间隙内不闪关 */
let hideTimer: number | null = null;
const clearHideTimer = () => {
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
};
const show = () => {
  clearHideTimer();
  setOpen(true);
};
const scheduleHide = () => {
  clearHideTimer();
  hideTimer = window.setTimeout(() => {
    hideTimer = null;
    setOpen(false);
  }, 120);
};
onBeforeUnmount(clearHideTimer);

/**
 * 触发器用 mouseover/mouseout（会冒泡，子元素上也能触发）；
 * relatedTarget 仍在触发器内部时是内部移动，忽略以免抖动。
 */
const onTriggerOver = (event: MouseEvent) => {
  if (triggerRef.value?.contains(event.relatedTarget as Node)) return;
  show();
};
const onTriggerOut = (event: MouseEvent) => {
  const related = event.relatedTarget as Node | null;
  if (related && triggerRef.value?.contains(related)) return;
  scheduleHide();
};

const floating = useFloating({
  open,
  anchor: triggerRef,
  panel: panelRef,
  onClose: () => {
    clearHideTimer();
    setOpen(false);
  },
  placement: computed(() => props.placement),
  layer: "tooltip",
  returnFocus: false,
});
</script>

<template>
  <span
    ref="triggerRef"
    class="ax-tooltip__trigger"
    :aria-describedby="id"
    @mouseover="onTriggerOver"
    @mouseout="onTriggerOut"
    @focusin="show"
    @focusout="
      () => {
        clearHideTimer();
        setOpen(false);
      }
    "
  >
    <slot />
  </span>
  <Teleport to="body">
    <div
      v-if="open"
      v-bind="attrs"
      :id="id"
      ref="panelRef"
      role="tooltip"
      :data-floating-root="floating.rootId"
      :data-placement="floating.placementAttr"
      :style="floating.panelStyle"
      :class="
        cx(
          'ax-floating',
          'ax-floating--tooltip',
          { 'ax-floating--hidden': !floating.visible },
          'ax-tooltip',
          attrs.class as string,
        )
      "
      @mouseenter="clearHideTimer"
      @mouseleave="scheduleHide"
    >
      <span class="ax-tooltip__content">{{ props.title }}</span>
    </div>
  </Teleport>
</template>
