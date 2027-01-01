<script setup lang="ts">
/**
 * Alert · 1px 边 + surface 底 + 左侧 2px 状态竖线；前置 20px 线描状态图标。
 * urgent 用 role="alert"（打断朗读）；一般提示用 role="status"。
 */
import { computed, ref, useAttrs, useSlots } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";
import type { IconName } from "../Icon/Icon.vue";

/** 四类状态；info 无专属图形，复用 info 图标与 action 色 */
export type AlertVariant = "info" | "success" | "warning" | "danger";

const ICONS: Record<AlertVariant, IconName> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
};

export interface AlertProps {
  /** 四类状态，默认 info */
  variant?: AlertVariant;
  /** 紧急提示用 role="alert"（打断朗读）；一般提示用 role="status" */
  urgent?: boolean;
  /** 可关闭：渲染带 aria-label 的关闭按钮，点击后整条消失 */
  closable?: boolean;
  /** 关闭按钮的可访问名称，默认「关闭提示」 */
  closeLabel?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<AlertProps>(), {
  variant: "info",
  urgent: false,
  closable: false,
});

const emit = defineEmits<{ close: [] }>();

const attrs = useAttrs();
const slots = useSlots();

const closed = ref(false);
const icon = computed(() => ICONS[props.variant]);

function onClose() {
  closed.value = true;
  emit("close");
}
</script>

<template>
  <div
    v-if="!closed"
    :role="props.urgent ? 'alert' : 'status'"
    :class="cx('ax-alert', `ax-alert--${props.variant}`, attrs.class as string)"
  >
    <Icon :name="icon" class="ax-alert__icon" />
    <div class="ax-alert__content">
      <div v-if="slots.title" class="ax-alert__title"><slot name="title" /></div>
      <div v-if="slots.default" class="ax-alert__body"><slot /></div>
    </div>
    <button v-if="props.closable" type="button" class="ax-alert__close ax-hit-area" :aria-label="props.closeLabel ?? '关闭提示'" @click="onClose">
      <Icon name="close" size="sm" />
    </button>
  </div>
</template>
