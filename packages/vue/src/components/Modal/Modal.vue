<script setup lang="ts">
/**
 * Modal：宽 ≤ 480，内边距 32，2px 圆角，surface，无重投影；遮罩 scrim；
 * 标题宋体 22；焦点锁定、Esc、焦点回原位（trapFocus）。
 * 确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮。
 */
import { computed, ref, useId, useSlots } from "vue";
import { useModalLayer } from "../_floating";
import Button from "../Button/Button.vue";
import { cx } from "../../utils";

export interface ModalProps {
  /** 确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮 */
  confirm?: boolean;
  /** 危险确认：徽章与确认按钮转 danger */
  danger?: boolean;
  okText?: string;
  cancelText?: string;
  /** 面板宽度，≤ 480 */
  width?: number | string;
  /** 点击遮罩关闭，默认 true */
  closeOnScrim?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ModalProps>(), {
  confirm: false,
  danger: false,
  okText: "确认",
  cancelText: "取消",
  closeOnScrim: true,
});

const emit = defineEmits<{ ok: []; cancel: [] }>();

const slots = useSlots();
const model = defineModel<boolean>("open");
const open = computed(() => model.value ?? false);

const titleId = useId();
const panelRef = ref<HTMLElement | null>(null);

const modal = useModalLayer(open, {
  panelRef,
  onClose: () => close(),
  lockScroll: true,
});

/** 关闭：同步 v-model 状态并发出 cancel 事件 */
const close = () => {
  model.value = false;
  emit("cancel");
};
</script>

<template>
  <Teleport to="body">
    <template v-if="open">
      <div
        class="ax-modal__scrim"
        aria-hidden="true"
        @click="props.closeOnScrim ? close() : undefined"
      />
      <div
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="slots.title ? titleId : undefined"
        :class="cx('ax-modal', $attrs.class as string)"
        :style="props.width !== undefined ? { width: typeof props.width === 'number' ? `${props.width}px` : props.width } : undefined"
        @keydown="modal.panelOnKeyDown"
      >
        <span
          v-if="props.confirm"
          aria-hidden="true"
          :class="cx('ax-modal__badge', { 'ax-modal__badge--danger': props.danger })"
        >
          ？
        </span>
        <div v-if="slots.title" :id="titleId" class="ax-modal__title"><slot name="title" /></div>
        <div class="ax-modal__body"><slot /></div>
        <div v-if="props.confirm" class="ax-modal__footer">
          <Button variant="secondary" @click="close">{{ props.cancelText }}</Button>
          <Button :variant="props.danger ? 'danger' : 'primary'" @click="emit('ok')">
            {{ props.okText }}
          </Button>
        </div>
        <div v-else-if="slots.footer" class="ax-modal__footer"><slot name="footer" /></div>
      </div>
    </template>
  </Teleport>
</template>
