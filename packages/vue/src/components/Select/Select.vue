<script setup lang="ts">
/**
 * Select：下划线触发器 + 16px 线描箭头（展开转 180°）；面板 surface + 1px 边 + 2px 圆角、
 * 无投影，项高 32；选中 = action 文字 + 左侧 1px 竖线；多选弱化标签回显（可移除、
 * 末行「+ 添加」、>3 折叠 +N）；自绘面板，不用原生弹层。
 * v-model:value 为字符串数组（单选时长度 ≤ 1）。
 */
import { computed, ref, useAttrs } from "vue";
import { useFloating } from "../_floating";
import { useRovingFocus } from "../_hooks";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  /** 多选：面板保持打开，回显弱化标签 */
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** 标签在上 */
  label?: string;
  /** 非受控初始值 */
  defaultValue?: string[];
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SelectProps>(), {
  multiple: false,
  disabled: false,
});

const emit = defineEmits<{ change: [value: string[]] }>();

const attrs = useAttrs();
const model = defineModel<string[]>("value");
const innerValue = ref<string[]>(props.defaultValue ?? []);
const value = computed<string[]>(() => model.value ?? innerValue.value);

const innerOpen = ref(false);
const open = computed(() => innerOpen.value);

function setValue(next: string[]) {
  if (model.value === undefined) innerValue.value = next;
  else model.value = next;
  emit("change", next);
}

function setOpen(next: boolean) {
  innerOpen.value = next;
}

const close = () => setOpen(false);
const shown = computed(() => props.options.filter((option) => value.value.includes(option.value)));

const triggerRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

const floating = useFloating({
  open: computed(() => open.value && !props.disabled),
  anchor: triggerRef,
  panel: panelRef,
  onClose: close,
  layer: "dropdown",
  matchWidth: true,
  initialFocus: computed(() => (shown.value.length === 0 ? ("first" as const) : ("none" as const))),
});

const roving = useRovingFocus({ itemSelector: ".ax-select__option", orientation: "vertical" });

function onPanelKeyDown(event: Event) {
  floating.panelOnKeyDown(event);
  if ((event as KeyboardEvent).defaultPrevented) return;
  roving.onKeyDown(event);
}

function pick(option: SelectOption) {
  if (option.disabled) return;
  if (props.multiple) {
    setValue(
      value.value.includes(option.value)
        ? value.value.filter((v) => v !== option.value)
        : [...value.value, option.value],
    );
  } else {
    setValue([option.value]);
    close();
  }
}

function remove(v: string) {
  setValue(value.value.filter((item) => item !== v));
}

function onRemoveKeyDown(event: KeyboardEvent, v: string) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    event.stopPropagation();
    remove(v);
  }
}
</script>

<template>
  <span :class="cx('ax-select', attrs.class as string)">
    <span v-if="props.label" class="ax-select__label">{{ props.label }}</span>
    <button
      type="button"
      ref="triggerRef"
      :class="cx('ax-select__trigger', { 'ax-select__trigger--disabled': props.disabled })"
      :disabled="props.disabled"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="props.label"
      @click="setOpen(!open)"
    >
      <template v-if="props.multiple && shown.length > 0">
        <span class="ax-select__tags">
          <span v-for="option in shown.slice(0, 3)" :key="option.value" class="ax-select__tag">
            {{ option.label }}
            <!-- 触发器本身是 button：移除控件用 role="button" 的 span，避免嵌套 button -->
            <span
              role="button"
              tabindex="0"
              class="ax-select__tag-remove"
              :aria-label="`移除 ${option.label}`"
              @click.stop="remove(option.value)"
              @keydown="onRemoveKeyDown($event, option.value)"
            >
              <Icon name="close" size="sm" />
            </span>
          </span>
          <span v-if="shown.length > 3" class="ax-select__more">+{{ shown.length - 3 }}</span>
          <span class="ax-select__add">添加</span>
        </span>
      </template>
      <span v-else-if="shown.length > 0" class="ax-select__value">{{ shown[0].label }}</span>
      <span v-else class="ax-select__placeholder">{{ props.placeholder ?? "请选择" }}</span>
      <Icon name="down" size="sm" class="ax-select__arrow" />
    </button>
    <Teleport to="body">
      <div
        v-if="open && !props.disabled"
        ref="panelRef"
        role="listbox"
        :aria-multiselectable="props.multiple || undefined"
        :aria-label="props.label"
        :data-floating-root="floating.rootId"
        :data-placement="floating.placementAttr"
        :style="floating.panelStyle"
        :class="
          cx(
            'ax-floating',
            'ax-floating--dropdown',
            { 'ax-floating--hidden': !floating.visible },
            'ax-select__panel',
          )
        "
        @keydown="onPanelKeyDown"
      >
        <button
          v-for="option in props.options"
          :key="option.value"
          type="button"
          role="option"
          :aria-selected="value.includes(option.value)"
          :class="
            cx('ax-select__option', {
              'ax-select__option--selected': value.includes(option.value),
              'ax-select__option--disabled': option.disabled,
            })
          "
          :disabled="option.disabled"
          @click="pick(option)"
        >
          <span class="ax-select__option-label">{{ option.label }}</span>
        </button>
      </div>
    </Teleport>
  </span>
</template>
