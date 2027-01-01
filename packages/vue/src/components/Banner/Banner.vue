<script setup lang="ts">
/**
 * Banner：页面顶部全宽横幅——16px 状态图标 + 文案 + 操作，内边距 12×20，1px 下边线；
 * 可关闭（偏好持久化）；role=status，紧急用 alert；不叠加多条，多条合并为一条。
 */
import { ref } from "vue";
import Icon, { type IconName } from "../Icon/Icon.vue";
import { cx } from "../../utils";

export type BannerVariant = "info" | "success" | "warning" | "danger";

export interface BannerProps {
  /** 四类状态，默认 info */
  variant?: BannerVariant;
  /** 是否可关闭 */
  closable?: boolean;
  /** 传入则关闭偏好持久化到 localStorage，刷新后不再出现 */
  storageKey?: string;
  /** 紧急横幅用 role="alert"，默认 role="status" */
  urgent?: boolean;
  className?: string;
}

const props = withDefaults(defineProps<BannerProps>(), {
  variant: "info",
  closable: false,
  storageKey: undefined,
  urgent: false,
  className: undefined,
});

const emit = defineEmits<{ close: [] }>();

const slots = defineSlots<{ default?: () => unknown; action?: () => unknown }>();

const VARIANT_ICON: Record<BannerVariant, IconName> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
};

function isDismissed(key?: string): boolean {
  if (!key || typeof localStorage === "undefined") return false;
  try {
    return localStorage.getItem(`ax-banner-${key}`) === "closed";
  } catch {
    return false;
  }
}

const dismissed = ref(isDismissed(props.storageKey));

function close() {
  dismissed.value = true;
  if (props.storageKey && typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(`ax-banner-${props.storageKey}`, "closed");
    } catch {
      /* 存储不可用时仅本次会话生效 */
    }
  }
  emit("close");
}
</script>

<template>
  <div
    v-if="!dismissed"
    :role="props.urgent ? 'alert' : 'status'"
    :class="cx('ax-banner', `ax-banner--${props.variant}`, props.className)"
  >
    <span aria-hidden="true" class="ax-banner__icon">
      <Icon :name="VARIANT_ICON[props.variant]" size="sm" />
    </span>
    <span class="ax-banner__content"><slot /></span>
    <span v-if="slots.action" class="ax-banner__action"><slot name="action" /></span>
    <button v-if="props.closable" type="button" class="ax-banner__close ax-hit-area" aria-label="关闭横幅" @click="close">
      <Icon name="close" size="sm" />
    </button>
  </div>
</template>
