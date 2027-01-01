<script setup lang="ts">
/**
 * Transfer：双栏 + 中间移动按钮（无可移项时禁用）；表头 12px 带已选计数；
 * 项可勾选、禁用项不可移；窄屏改上下布局（CSS）。
 * v-model:targetKeys 受控/非受控两用。
 */
import { computed, ref } from "vue";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";

export interface TransferItem {
  key: string;
  title: string;
  disabled?: boolean;
}

export interface TransferProps {
  /** 全量数据 */
  data: TransferItem[];
  /** 栏标题，默认「未选 / 已选」 */
  titles?: [string, string];
  disabled?: boolean;
  /** 非受控初始已选 keys */
  defaultTargetKeys?: string[];
}

const props = withDefaults(defineProps<TransferProps>(), {
  titles: () => ["未选", "已选"] as [string, string],
  disabled: false,
  defaultTargetKeys: () => [],
});
const emit = defineEmits<{
  change: [targetKeys: string[], direction: "left" | "right", movedKeys: string[]];
}>();

const model = defineModel<string[]>("targetKeys");
const innerTarget = ref<Set<string>>(new Set(props.defaultTargetKeys));
const leftChecked = ref<Set<string>>(new Set());
const rightChecked = ref<Set<string>>(new Set());

const target = computed<Set<string>>(() => (model.value !== undefined ? new Set(model.value) : innerTarget.value));

function setTarget(next: Set<string>, direction: "left" | "right", movedKeys: string[]) {
  if (model.value === undefined) innerTarget.value = new Set(next);
  else model.value = [...next];
  emit("change", [...next], direction, movedKeys);
}

function toggle(side: "left" | "right", key: string) {
  const current = side === "left" ? leftChecked.value : rightChecked.value;
  const next = new Set(current);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  if (side === "left") leftChecked.value = next;
  else rightChecked.value = next;
}

function moveRight() {
  const movable = [...leftChecked.value].filter((k) => {
    const item = props.data.find((d) => d.key === k);
    return item && !item.disabled && !target.value.has(k);
  });
  if (movable.length === 0) return;
  setTarget(new Set([...target.value, ...movable]), "right", movable);
  leftChecked.value = new Set();
}

function moveLeft() {
  const movable = [...rightChecked.value].filter((k) => {
    const item = props.data.find((d) => d.key === k);
    return item && !item.disabled;
  });
  if (movable.length === 0) return;
  const next = new Set(target.value);
  for (const k of movable) next.delete(k);
  setTarget(next, "left", movable);
  rightChecked.value = new Set();
}

const sourceItems = computed(() => props.data.filter((d) => !target.value.has(d.key)));
const targetItems = computed(() => props.data.filter((d) => target.value.has(d.key)));

function usableCount(items: TransferItem[]) {
  return items.length - items.filter((item) => item.disabled).length;
}
</script>

<template>
  <div :class="cx('ax-transfer', $attrs.class as string)">
    <div class="ax-transfer__column" :aria-label="props.titles[0]">
      <div class="ax-transfer__head">
        <span class="ax-transfer__title">{{ props.titles[0] }}</span>
        <span class="ax-transfer__count" aria-live="polite">已选 {{ usableCount(sourceItems) }}</span>
      </div>
      <ul class="ax-transfer__list" role="listbox" aria-multiselectable="true" :aria-label="props.titles[0]">
        <li v-if="sourceItems.length === 0" class="ax-transfer__empty">暂无数据</li>
        <li v-for="item in sourceItems" v-else :key="item.key">
          <button
            type="button"
            role="option"
            :aria-selected="leftChecked.has(item.key)"
            :aria-disabled="item.disabled || undefined"
            :class="
              cx('ax-transfer__item', {
                'ax-transfer__item--selected': leftChecked.has(item.key),
                'ax-transfer__item--disabled': item.disabled,
              })
            "
            @click="!item.disabled && !props.disabled && toggle('left', item.key)"
          >
            <span aria-hidden="true" :class="cx('ax-transfer__box', { 'ax-transfer__box--on': leftChecked.has(item.key) })" />
            <span class="ax-transfer__item-title">{{ item.title }}</span>
          </button>
        </li>
      </ul>
    </div>
    <div class="ax-transfer__actions">
      <button
        type="button"
        class="ax-transfer__move"
        aria-label="移到已选"
        :disabled="props.disabled || leftChecked.size === 0"
        @click="moveRight"
      >
        <Icon name="right" size="sm" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="ax-transfer__move"
        aria-label="移回未选"
        :disabled="props.disabled || rightChecked.size === 0"
        @click="moveLeft"
      >
        <Icon name="left" size="sm" aria-hidden="true" />
      </button>
    </div>
    <div class="ax-transfer__column" :aria-label="props.titles[1]">
      <div class="ax-transfer__head">
        <span class="ax-transfer__title">{{ props.titles[1] }}</span>
        <span class="ax-transfer__count" aria-live="polite">已选 {{ usableCount(targetItems) }}</span>
      </div>
      <ul class="ax-transfer__list" role="listbox" aria-multiselectable="true" :aria-label="props.titles[1]">
        <li v-if="targetItems.length === 0" class="ax-transfer__empty">暂无数据</li>
        <li v-for="item in targetItems" v-else :key="item.key">
          <button
            type="button"
            role="option"
            :aria-selected="rightChecked.has(item.key)"
            :aria-disabled="item.disabled || undefined"
            :class="
              cx('ax-transfer__item', {
                'ax-transfer__item--selected': rightChecked.has(item.key),
                'ax-transfer__item--disabled': item.disabled,
              })
            "
            @click="!item.disabled && !props.disabled && toggle('right', item.key)"
          >
            <span aria-hidden="true" :class="cx('ax-transfer__box', { 'ax-transfer__box--on': rightChecked.has(item.key) })" />
            <span class="ax-transfer__item-title">{{ item.title }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
