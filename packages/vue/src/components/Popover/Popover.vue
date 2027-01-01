<script setup lang="ts">
/**
 * Popover：触发器 + 1px 边 + 2px 圆角面板；点击外部 / Esc 关闭，焦点回触发器。
 * 触发器经 #trigger 插槽提供（slot props: { open, toggle }），需渲染单个原生元素并自行绑定 @click="toggle"。
 * 复杂表单请改用 Modal。
 */
import { computed, ref, useAttrs, useId } from "vue";
import { useFloating, useTriggerEl } from "../_floating";
import { cx } from "../../utils";

export interface PopoverProps {
  /** 面板标题，可选（有 title 时面板以 aria-labelledby 关联） */
  title?: string;
  /** 受控打开状态（v-model:open） */
  defaultOpen?: boolean;
  /** 首选位置，默认 bottom-start */
  placement?: "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";
  /** 面板的可访问名称（无 title 时建议提供） */
  ariaLabel?: string;
}

defineOptions({ inheritAttrs: false });

const props = defineProps<PopoverProps>();
const attrs = useAttrs();

const model = defineModel<boolean>("open");
const innerOpen = ref(props.defaultOpen ?? false);
const open = computed(() => model.value ?? innerOpen.value);

function setOpen(next: boolean) {
  if (model.value === undefined) innerOpen.value = next;
  else model.value = next;
}
const toggle = () => setOpen(!open.value);
const close = () => setOpen(false);

const triggerWrapRef = ref<HTMLElement | null>(null);
const triggerEl = useTriggerEl(triggerWrapRef);
const panelRef = ref<HTMLElement | null>(null);

const titleId = useId();
const labelledBy = computed(() => (props.title !== undefined ? titleId : undefined));

const floating = useFloating({
  open,
  anchor: triggerEl,
  panel: panelRef,
  onClose: close,
  placement: computed(() => props.placement),
  layer: "overlay",
});
</script>

<template>
  <span ref="triggerWrapRef" style="display: contents">
    <span ref="triggerWrapRef" style="display: contents">
      <slot name="trigger" :open="open" :toggle="toggle" />
    </span>
  </span>
  <Teleport to="body">
    <div
      v-if="open"
      v-bind="{ ...attrs, class: undefined, 'aria-label': undefined }"
      :id="labelledBy ?? undefined"
      ref="panelRef"
      role="dialog"
      :aria-labelledby="labelledBy"
      :aria-label="props.title !== undefined ? undefined : props.ariaLabel"
      :data-floating-root="floating.rootId"
      :data-placement="floating.placementAttr"
      :style="floating.panelStyle"
      :class="
        cx(
          'ax-floating',
          'ax-floating--overlay',
          { 'ax-floating--hidden': !floating.visible },
          'ax-popover',
          attrs.class as string,
        )
      "
      @keydown="floating.panelOnKeyDown"
    >
      <div v-if="props.title !== undefined" class="ax-popover__title">{{ props.title }}</div>
      <div class="ax-popover__body"><slot /></div>
    </div>
  </Teleport>
</template>
