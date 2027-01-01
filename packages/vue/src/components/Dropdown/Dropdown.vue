<script setup lang="ts">
/**
 * Dropdown：面板 surface + 1px 边 + 2px 圆角 + elevation-lg，项高 32；
 * 危险项 1px 线隔离；上下键漫游、Enter 选中、Esc / 点击外部关闭，焦点回触发器。
 * 触发器经 #trigger 插槽提供（slot props: { open, toggle }），需渲染单个原生元素并自行绑定 aria-expanded / @click。
 * arrow 模式：触发器与箭头包在同一个点击区域（点箭头同样开合，展开旋转 180°）。
 */
import { computed, ref, useAttrs } from "vue";
import { useFloating, useTriggerEl } from "../_floating";
import { useRovingFocus } from "../_hooks";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

/** 下拉菜单项：danger 项以 1px 线与其余项隔离 */
export interface DropdownItem {
  key: string;
  /** 菜单文字 */
  label: string;
  /** 前置图标名（如勾选标记） */
  icon?: string;
  /** 危险操作（删除等）：danger 文字色 + 上方 1px 隔离线 */
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  items: DropdownItem[];
  /** 非受控初始打开状态，默认 false */
  defaultOpen?: boolean;
  /** 首选位置，默认 bottom-start */
  placement?: "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";
  /** 触发器右侧追加下箭头（点箭头同样开合，展开旋转 180°） */
  arrow?: boolean;
}

const props = withDefaults(defineProps<DropdownProps>(), { arrow: false });
const emit = defineEmits<{ select: [key: string]; openChange: [open: boolean] }>();

const attrs = useAttrs();
const model = defineModel<boolean>("open");
const innerOpen = ref(props.defaultOpen ?? false);
const open = computed(() => model.value ?? innerOpen.value);

function setOpen(next: boolean) {
  if (model.value === undefined) innerOpen.value = next;
  else model.value = next;
  emit("openChange", next);
}

const toggleOpen = () => setOpen(!open.value);
const close = () => setOpen(false);

/** 触发器宿主：arrow 模式即 wrapper，非 arrow 模式为 display:contents 的透明 span */
const triggerWrapRef = ref<HTMLElement | null>(null);
const triggerEl = useTriggerEl(triggerWrapRef);
// arrow 模式下锚点上移到 wrapper（包住触发器与箭头）
const wrapperRef = triggerWrapRef;
const anchor = computed(() => (props.arrow ? wrapperRef.value : triggerEl.value));

const panelRef = ref<HTMLElement | null>(null);
const floating = useFloating({
  open,
  anchor,
  panel: panelRef,
  onClose: close,
  placement: computed(() => props.placement),
  layer: "dropdown",
  initialFocus: "first",
});

const roving = useRovingFocus({ itemSelector: ".ax-dropdown__item", orientation: "vertical" });

function handleArrowZoneClick(event: MouseEvent) {
  // 触发器按钮自己处理开合（@click="toggle"）；wrapper 只兜住箭头区域的点击
  if ((event.target as HTMLElement).closest("button")) return;
  toggleOpen();
}

function onPanelKeyDown(event: Event) {
  // Esc 由浮层基础设施处理（嵌套时只关最内层），方向键交给漫游
  floating.panelOnKeyDown(event);
  if ((event as KeyboardEvent).defaultPrevented) return;
  roving.onKeyDown(event);
}

function pick(item: DropdownItem) {
  if (item.disabled) return;
  emit("select", item.key);
  close();
}
</script>

<template>
  <span
    v-if="props.arrow"
    ref="wrapperRef"
    class="ax-dropdown__trigger"
    tabindex="-1"
    @click="handleArrowZoneClick"
  >
    <slot name="trigger" :open="open" :toggle="toggleOpen" />
    <Icon
      name="down"
      size="sm"
      aria-hidden="true"
      :class="cx('ax-dropdown__arrow', open && 'ax-dropdown__arrow--open')"
    />
  </span>
  <span
    v-else
    ref="triggerWrapRef"
    style="display: contents"
  >
    <slot name="trigger" :open="open" :toggle="toggleOpen" />
  </span>
  <Teleport to="body">
    <div
      v-if="open"
      v-bind="attrs"
      ref="panelRef"
      role="menu"
      aria-orientation="vertical"
      :data-floating-root="floating.rootId"
      :data-placement="floating.placementAttr"
      :style="floating.panelStyle"
      :class="
        cx('ax-floating', 'ax-floating--dropdown', { 'ax-floating--hidden': !floating.visible }, 'ax-dropdown', attrs.class as string)
      "
      @keydown="onPanelKeyDown"
    >
      <button
        v-for="item in props.items"
        :key="item.key"
        type="button"
        role="menuitem"
        :class="
          cx('ax-dropdown__item', {
            'ax-dropdown__item--danger': item.danger,
            'ax-dropdown__item--disabled': item.disabled,
          })
        "
        :disabled="item.disabled"
        @click="pick(item)"
      >
        <span v-if="item.icon" class="ax-dropdown__icon"><Icon :name="item.icon as never" size="sm" aria-hidden="true" /></span>
        <span class="ax-dropdown__label">{{ item.label }}</span>
      </button>
    </div>
  </Teleport>
</template>
