<script setup lang="ts">
/**
 * Tag · 不承担主操作。可勾选与可关闭不要同时使用（按钮里不能再嵌按钮），同时传入时按可勾选处理。
 * 可勾选：v-model:pressed 绑定勾选状态。
 */
import { computed, ref } from "vue";
import { cx } from "../../utils";

export interface TagProps {
  /** 描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多使用两种 */
  variant?: "outline" | "soft" | "solid";
  /** 带总数：名称后接等宽数字；计数为 0 时整个标签不渲染 */
  count?: number;
  /** 可关闭：渲染带 aria-label 的关闭按钮 */
  closable?: boolean;
  /** 关闭按钮的可访问名称，默认「移除 标签」 */
  closeLabel?: string;
  /** 可勾选：用于筛选多选，渲染为 aria-pressed 的按钮 */
  selectable?: boolean;
  /** 勾选初始状态（未绑定 v-model:pressed 时生效） */
  defaultPressed?: boolean;
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TagProps>(), {
  variant: "outline",
  closable: false,
  selectable: false,
  defaultPressed: false,
  disabled: false,
});

const emit = defineEmits<{ close: [event: MouseEvent] }>();

const pressedModel = defineModel<boolean>("pressed");
const innerPressed = ref(props.defaultPressed);
const isPressed = computed(() => pressedModel.value ?? innerPressed.value);

const showClose = computed(() => props.closable && !props.selectable);

// 计数为 0 的筛选项没有意义，整个标签隐藏
const visible = computed(() => props.count !== 0);

function toggle() {
  const next = !isPressed.value;
  // 未绑定时 defineModel 的 ref 是本地状态，赋值即为非受控切换
  pressedModel.value = next;
  if (pressedModel.value === undefined) innerPressed.value = next;
}

function onClose(event: MouseEvent) {
  event.stopPropagation();
  emit("close", event);
}
</script>

<template>
  <button
    v-if="visible && props.selectable"
    v-bind="$attrs"
    type="button"
    :class="
      cx('ax-tag', `ax-tag--${props.variant}`, { 'ax-tag--selectable': true, 'is-selected': isPressed }, $attrs.class as string)
    "
    :aria-pressed="isPressed"
    :disabled="props.disabled"
    @click="toggle"
  >
    <span class="ax-tag__label"><slot /></span>
    <span v-if="props.count !== undefined" class="ax-tag__count">{{ props.count }}</span>
  </button>
  <span
    v-else-if="visible"
    v-bind="$attrs"
    :class="cx('ax-tag', `ax-tag--${props.variant}`, $attrs.class as string)"
  >
    <span class="ax-tag__label"><slot /></span>
    <span v-if="props.count !== undefined" class="ax-tag__count">{{ props.count }}</span>
    <button
      v-if="showClose"
      type="button"
      class="ax-tag__close ax-hit-area"
      :aria-label="props.closeLabel ?? '移除 标签'"
      :disabled="props.disabled"
      @click="onClose"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        stroke-linecap="square"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </button>
  </span>
</template>
