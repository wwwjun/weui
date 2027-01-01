<script setup lang="ts">
/**
 * Drawer：侧滑 400 宽，2px 圆角侧（非贴边侧）、1px 边；
 * 关闭按钮、Esc、遮罩点击三条路径齐全；焦点锁定、焦点回原位。
 */
import { computed, ref, useId, useSlots } from "vue";
import { useModalLayer } from "../_floating";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

export interface DrawerProps {
  /** 侧滑方向，默认 right */
  placement?: "left" | "right";
  /** 点击遮罩关闭，默认 true */
  closeOnScrim?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrawerProps>(), { placement: "right", closeOnScrim: true });

const emit = defineEmits<{ close: [] }>();

const slots = useSlots();
const model = defineModel<boolean>("open");
const open = computed(() => model.value ?? false);

const titleId = useId();
const panelRef = ref<HTMLElement | null>(null);

const drawer = useModalLayer(open, { panelRef, onClose: () => close(), lockScroll: true });

/** 关闭：同步 v-model 状态并发出 close 事件 */
const close = () => {
  model.value = false;
  emit("close");
};
</script>

<template>
  <Teleport to="body">
    <template v-if="open">
      <div class="ax-drawer__scrim" aria-hidden="true" @click="props.closeOnScrim ? close() : undefined" />
      <div
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="slots.title ? titleId : undefined"
        :data-placement="props.placement"
        :class="cx('ax-drawer', $attrs.class as string)"
        @keydown="drawer.panelOnKeyDown"
      >
        <div class="ax-drawer__head">
          <div v-if="slots.title" :id="titleId" class="ax-drawer__title"><slot name="title" /></div>
          <button type="button" class="ax-drawer__close" aria-label="关闭" @click="close">
            <Icon name="close" size="sm" />
          </button>
        </div>
        <div class="ax-drawer__body"><slot /></div>
        <div v-if="slots.footer" class="ax-drawer__footer"><slot name="footer" /></div>
      </div>
    </template>
  </Teleport>
</template>
