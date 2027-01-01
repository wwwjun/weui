<script setup lang="ts">
/**
 * Popconfirm：标题 + 说明 + 两按钮，2px 圆角面板；默认焦点在取消。
 * 触发器经 #trigger 插槽提供（slot props: { open, toggle }），需渲染单个原生元素并自行绑定 @click="toggle"。
 * 不可逆操作请改用 Modal。
 */
import { computed, ref, useAttrs } from "vue";
import { useFloating, useTriggerEl } from "../_floating";
import Button from "../Button/Button.vue";
import { cx } from "../../utils";

export interface PopconfirmProps {
  /** 标题：确认问句 */
  title: string;
  /** 补充说明，可选 */
  description?: string;
  okText?: string;
  cancelText?: string;
  /** 危险确认：确认按钮转 danger 形态 */
  danger?: boolean;
  /** 非受控初始打开状态，默认 false */
  defaultOpen?: boolean;
  /** 首选位置，默认 bottom-start */
  placement?: "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<PopconfirmProps>(), {
  okText: "确认",
  cancelText: "取消",
  danger: false,
  defaultOpen: false,
});

const emit = defineEmits<{ confirm: []; cancel: [] }>();

const attrs = useAttrs();

const model = defineModel<boolean | undefined>("open", { default: undefined });
const innerOpen = ref(props.defaultOpen);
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

const floating = useFloating({
  open,
  anchor: triggerEl,
  panel: panelRef,
  onClose: close,
  placement: computed(() => props.placement),
  layer: "overlay",
  initialFocus: "first",
});

function onConfirm() {
  emit("confirm");
  close();
}

function onCancel() {
  emit("cancel");
  close();
}
</script>

<template>
  <span ref="triggerWrapRef" style="display: contents">
    <slot name="trigger" :open="open" :toggle="toggle" />
  </span>
  <Teleport to="body">
    <div
      v-if="open"
      v-bind="attrs"
      ref="panelRef"
      role="dialog"
      :data-floating-root="floating.rootId"
      :data-placement="floating.placementAttr"
      :style="floating.panelStyle"
      :class="
        cx(
          'ax-floating',
          'ax-floating--overlay',
          { 'ax-floating--hidden': !floating.visible },
          'ax-popconfirm',
          attrs.class as string,
        )
      "
      @keydown="floating.panelOnKeyDown"
    >
      <div class="ax-popconfirm__title">{{ props.title }}</div>
      <div v-if="props.description !== undefined" class="ax-popconfirm__desc">{{ props.description }}</div>
      <div class="ax-popconfirm__actions">
        <!-- 取消在前：initialFocus="first" 使默认焦点落在取消 -->
        <Button size="sm" variant="secondary" @click="onCancel">{{ props.cancelText }}</Button>
        <Button size="sm" :variant="props.danger ? 'danger' : 'primary'" @click="onConfirm">
          {{ props.okText }}
        </Button>
      </div>
    </div>
  </Teleport>
</template>
