<script setup lang="ts">
/**
 * Toast：单条轻反馈；surface + 1px 边 + elevation-lg；进入只做透明度；role="status"。
 * 支持位置（top/bottom/center）与偏移、状态图标（type）、duration=0 不自动消失、closable 关闭按钮。
 */
import { computed, ref, useAttrs, watch } from "vue";
import Icon from "../Icon/Icon.vue";
import type { IconName } from "../Icon/Icon.vue";
import { cx } from "../../utils";

/** 出现位置：bottom 底部居中（默认）/ top 顶部居中 / center 屏幕正中 */
export type ToastPosition = "bottom" | "top" | "center";

/** 状态类型：决定前置图标与其颜色 */
export type ToastType = "success" | "danger" | "warning" | "info";

const TYPE_ICON: Record<ToastType, IconName> = {
  success: "check",
  danger: "error",
  warning: "warning",
  info: "info",
};

export interface ToastProps {
  /** 自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭），默认 4000 */
  duration?: number;
  /** 出现位置，默认 bottom */
  position?: ToastPosition;
  /** 距对应屏幕边缘的偏移（数字按 px；center 时忽略） */
  offset?: number | string;
  /** 状态类型：显示前置彩色图标 */
  type?: ToastType;
  /** 显示右侧关闭按钮 */
  closable?: boolean;
  /** 非受控初始显示，默认 false */
  defaultOpen?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ToastProps>(), {
  duration: 4000,
  position: "bottom",
  closable: false,
  defaultOpen: false,
});

const attrs = useAttrs();

const model = defineModel<boolean>("open");
const innerOpen = ref(props.defaultOpen);
const open = computed(() => model.value ?? innerOpen.value);

function setOpen(next: boolean) {
  if (model.value === undefined) innerOpen.value = next;
  else model.value = next;
}

// 自动消失计时：open 或 duration 变化时重置
watch(
  [open, () => props.duration],
  ([isOpen, duration]) => {
    if (!isOpen || duration <= 0) return;
    const timer = window.setTimeout(() => setOpen(false), duration);
    return () => window.clearTimeout(timer);
  },
  { flush: "post" },
);

const offsetStyle = computed(() => {
  if (props.offset === undefined || props.position === "center") return undefined;
  return { [props.position]: typeof props.offset === "number" ? `${props.offset}px` : props.offset };
});

const iconName = computed(() => (props.type ? TYPE_ICON[props.type] : null));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      v-bind="attrs"
      role="status"
      :class="
        cx(
          'ax-toast',
          props.position !== 'bottom' && `ax-toast--${props.position}`,
          attrs.class as string,
        )
      "
      :style="offsetStyle"
    >
      <Icon
        v-if="props.type"
        :name="iconName!"
        size="sm"
        aria-hidden="true"
        :class="cx('ax-toast__icon', `ax-toast__icon--${props.type}`)"
      />
      <span class="ax-toast__content"><slot /></span>
      <button v-if="props.closable" type="button" class="ax-toast__close" aria-label="关闭" @click="setOpen(false)">
        <Icon name="close" size="sm" />
      </button>
    </div>
  </Teleport>
</template>
