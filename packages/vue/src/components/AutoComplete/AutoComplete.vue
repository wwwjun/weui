<script setup lang="ts">
/**
 * AutoComplete：输入建议列表。
 * 匹配段 500 字重；上下键 + Enter 选择；Esc 关闭；选中回填输入框。
 * v-model:value 受控/非受控两用。
 */
import { computed, ref, useAttrs, useId } from "vue";
import { useFloating } from "../_floating";
import { cx } from "../../utils";

export interface AutoCompleteOption {
  value: string;
  /** 展示内容，缺省用 value */
  label?: string;
  disabled?: boolean;
}

export interface AutoCompleteProps {
  options: AutoCompleteOption[];
  placeholder?: string;
  disabled?: boolean;
  /** 非受控初始输入值 */
  defaultValue?: string;
}

const props = withDefaults(defineProps<AutoCompleteProps>(), { disabled: false, defaultValue: "" });

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();

const emit = defineEmits<{ change: [value: string]; select: [value: string] }>();

const model = defineModel<string>("value");
const ownValue = ref(props.defaultValue);
const value = computed(() => model.value ?? ownValue.value ?? "");

const open = ref(false);
const activeIndex = ref(-1);
const panelRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLElement | null>(null);

const ownId = useId();
const inputId = computed(() => ((attrs.id as string | undefined) ?? `ax-autocomplete-${ownId}`) as string);
const listboxId = computed(() => `${inputId.value}-listbox`);

function setValue(next: string) {
  if (model.value === undefined) ownValue.value = next;
  else model.value = next;
  emit("change", next);
}

// 简单包含匹配；空输入不展示
const matches = computed(() =>
  value.value.trim() === "" ? [] : props.options.filter((option) => option.value.includes(value.value.trim())),
);
const listOpen = computed(() => open.value && matches.value.length > 0);

const floating = useFloating({
  open: listOpen,
  anchor: inputRef,
  panel: panelRef,
  onClose: () => setOpen(false),
  placement: "bottom-start",
  layer: "dropdown",
  closeOnEscape: false,
  returnFocus: false,
});

function setOpen(next: boolean) {
  open.value = next;
  if (!next) activeIndex.value = -1;
}

function commit(option: AutoCompleteOption) {
  setValue(option.value);
  emit("select", option.value);
  setOpen(false);
}

function onInput(event: Event) {
  setValue((event.target as HTMLInputElement).value);
  setOpen(true);
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    if (open.value) {
      event.stopPropagation();
      setOpen(false);
    }
    return;
  }
  if (!listOpen.value) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    let next = activeIndex.value + 1;
    while (next < matches.value.length && matches.value[next].disabled) next += 1;
    if (next < matches.value.length) activeIndex.value = next;
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    let next = activeIndex.value - 1;
    while (next >= 0 && matches.value[next].disabled) next -= 1;
    if (next >= 0) activeIndex.value = next;
  } else if (event.key === "Enter") {
    const option = matches.value[activeIndex.value];
    if (option && !option.disabled) {
      event.preventDefault();
      commit(option);
    }
  }
}

/** 匹配段三段切分：[before, match, after]；无 label 且能匹配时高亮中段 */
function matchParts(option: AutoCompleteOption): [string, string, string] | null {
  if (option.label !== undefined) return null;
  const query = value.value.trim();
  const idx = option.value.indexOf(query);
  if (idx < 0 || query === "") return null;
  return [option.value.slice(0, idx), option.value.slice(idx, idx + query.length), option.value.slice(idx + query.length)];
}
</script>

<template>
  <span :class="cx('ax-autocomplete', $attrs.class as string)">
    <input
      :id="inputId"
      ref="inputRef"
      type="text"
      role="combobox"
      :aria-expanded="listOpen"
      :aria-controls="listboxId"
      aria-autocomplete="list"
      :aria-activedescendant="activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined"
      class="ax-autocomplete__input"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :value="value"
      @input="onInput"
      @focus="setOpen(true)"
      @keydown="onKeyDown"
    />
    <Teleport to="body">
      <div
        v-if="listOpen"
        :id="listboxId"
        ref="panelRef"
        role="listbox"
        :data-floating-root="floating.rootId"
        :data-placement="floating.placementAttr"
        :style="floating.panelStyle"
        :class="
          cx(
            'ax-floating',
            'ax-floating--dropdown',
            { 'ax-floating--hidden': !floating.visible },
            'ax-autocomplete__panel',
            attrs.class as string,
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <button
          v-for="(option, index) in matches"
          :id="`${listboxId}-${index}`"
          :key="option.value"
          type="button"
          role="option"
          :aria-selected="index === activeIndex"
          :class="
            cx('ax-autocomplete__option', {
              'ax-autocomplete__option--active': index === activeIndex,
              'ax-autocomplete__option--disabled': option.disabled,
            })
          "
          :disabled="option.disabled"
          @mousedown.prevent="commit(option)"
        >
          <template v-if="option.label !== undefined">{{ option.label }}</template>
          <template v-else-if="matchParts(option)">
            <span>{{ matchParts(option)![0] }}</span>
            <strong class="ax-autocomplete__match">{{ matchParts(option)![1] }}</strong>
            <span>{{ matchParts(option)![2] }}</span>
          </template>
          <template v-else>{{ option.value }}</template>
        </button>
      </div>
    </Teleport>
  </span>
</template>
