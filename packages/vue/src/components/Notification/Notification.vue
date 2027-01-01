<script setup lang="ts">
/**
 * Notification：右上堆叠，宽 ≤ 360，surface + 1px 边 + 2px 圆角 + elevation-lg，内边距 20；
 * 状态圆点并入标题行（弹性居中）；8s 或手动关闭。
 * 堆叠容器：多个 Notification 共用 #ax-notification-stack（fixed 右上），全部卸载后移除。
 */
import { computed, onBeforeUnmount, ref, useAttrs, watch } from "vue";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

export interface NotificationProps {
  /** success / danger，默认 success；状态圆点并入标题行 */
  type?: "success" | "danger";
  /** 自动关闭毫秒数，默认 8000 */
  duration?: number;
  /** 非受控初始显示，默认 false */
  defaultOpen?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<NotificationProps>(), { type: "success", duration: 8000, defaultOpen: false });

const emit = defineEmits<{ close: [] }>();

const attrs = useAttrs();
const model = defineModel<boolean | undefined>("open", { default: undefined });
const innerOpen = ref(props.defaultOpen);
const open = computed(() => model.value ?? innerOpen.value);

function setOpen(next: boolean) {
  if (model.value === undefined) innerOpen.value = next;
  else model.value = next;
}

// 自动关闭计时：open 或 duration 变化时重置
watch(
  [open, () => props.duration],
  ([isOpen, duration]) => {
    if (!isOpen || duration <= 0) return;
    // 自动关闭走 close()，与手动关闭同一条回调路径（onClose 不漏发）
    const timer = window.setTimeout(() => close(), duration);
    return () => window.clearTimeout(timer);
  },
  { flush: "post", immediate: true },
);

function close() {
  emit("close");
  setOpen(false);
}

/** 右上堆叠容器：多个 Notification 共用 */
const STACK_ID = "ax-notification-stack";

function ensureStackHost(): HTMLElement {
  let host = document.getElementById(STACK_ID);
  if (!host) {
    host = document.createElement("div");
    host.id = STACK_ID;
    // 定位样式挂在 .ax-notification-stack（fixed 右上堆叠），id 仅作查找
    host.className = "ax-notification-stack";
    document.body.appendChild(host);
  }
  return host;
}

const stackHost = ref<HTMLElement | null>(null);

function mountStack() {
  stackHost.value = ensureStackHost();
}

onBeforeUnmount(() => {
  // 组件全部卸载后移除容器
  const current = document.getElementById(STACK_ID);
  if (current && current.childElementCount === 0) current.remove();
});

mountStack();
</script>

<template>
  <Teleport :to="stackHost ?? 'body'" :disabled="!stackHost">
    <div
      v-if="open"
      v-bind="attrs"
      role="status"
      :aria-label="$attrs['aria-label'] as string | undefined"
      :class="cx('ax-notification', `ax-notification--${props.type}`, attrs.class as string)"
    >
      <div class="ax-notification__head">
        <span aria-hidden="true" class="ax-notification__dot" />
        <span class="ax-notification__title"><slot name="title" /></span>
        <button type="button" class="ax-notification__close" aria-label="关闭通知" @click="close">
          <Icon name="close" size="sm" />
        </button>
      </div>
      <div v-if="$slots.default" class="ax-notification__content"><slot /></div>
    </div>
  </Teleport>
</template>
