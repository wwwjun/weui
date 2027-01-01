<script setup lang="ts">
/**
 * Cascader：分列面板（2px 圆角、1px 边）；已选路径可视化，其余 text-muted；
 * 左右键切列、上下键换项、Enter 确认、Esc 关闭。
 * v-model:value 受控/非受控两用。
 */
import { computed, nextTick, ref, useAttrs, useId } from "vue";
import { useFloating } from "../_floating";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";

export interface CascaderOption {
  key: string;
  title: string;
  disabled?: boolean;
  children?: CascaderOption[];
}

export interface CascaderProps {
  options: CascaderOption[];
  disabled?: boolean;
  placeholder?: string;
  /** 非受控初始已选叶子 key */
  defaultValue?: string;
}

const props = withDefaults(defineProps<CascaderProps>(), { disabled: false, placeholder: "请选择" });

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();
const emit = defineEmits<{ change: [key: string, path: string[]] }>();

const model = defineModel<string>("value");
const inner = ref<string | undefined>(props.defaultValue);
const value = computed(() => model.value ?? inner.value);

const open = ref(false);
const panelRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);

const ownId = useId();
const triggerId = computed(() => ((attrs.id as string | undefined) ?? `ax-cascader-${ownId}`) as string);

const floating = useFloating({
  open,
  anchor: triggerRef,
  panel: panelRef,
  onClose: () => setOpen(false),
  placement: "bottom-start",
  layer: "dropdown",
});

function setOpen(next: boolean) {
  open.value = next;
}

function findByKey(key: string): CascaderOption[] | null {
  const walk = (nodes: CascaderOption[], trail: CascaderOption[]): CascaderOption[] | null => {
    for (const node of nodes) {
      if (node.key === key) return [...trail, node];
      if (node.children?.length) {
        const found = walk(node.children, [...trail, node]);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(props.options, []);
}

const selectedPath = computed(() => (value.value ? findByKey(value.value) : null));

interface Column {
  options: CascaderOption[];
  /** 该列当前高亮（待选）key */
  activeKey: string | null;
}

// 面板列：初始列 = 选中路径逐级展开（无选中则只有第一列）
function initialColumns(): Column[] {
  if (!selectedPath.value) return [{ options: props.options, activeKey: null }];
  const cols: Column[] = [];
  let level = props.options;
  for (const node of selectedPath.value!) {
    cols.push({ options: level, activeKey: node.key });
    level = node.children ?? [];
  }
  // 已是叶子：回显路径；中间层：继续展开下一列
  if (level.length > 0) cols.push({ options: level, activeKey: null });
  return cols;
}

const columns = ref<Column[]>(initialColumns());

function setValue(key: string, path: CascaderOption[]) {
  if (model.value === undefined) inner.value = key;
  else model.value = key;
  emit("change", key, path.map((n) => n.title));
}

async function pick(option: CascaderOption, depth: number): Promise<Column[]> {
  if (option.disabled) return columns.value;
  const next = columns.value
    .slice(0, depth + 1)
    .map((col, i) => (i === depth ? { ...col, activeKey: option.key } : col));
  if (option.children?.length) {
    const withChild = [...next, { options: option.children, activeKey: null }];
    columns.value = withChild;
    // 键盘路径需要聚焦新列：等 DOM 提交后再找目标
    await nextTick();
    return withChild;
  }
  // 叶子：沿各列 activeKey 走出整条路径
  const path: CascaderOption[] = [];
  let pool: CascaderOption[] = props.options;
  for (let i = 0; i <= depth; i += 1) {
    const key = i === depth ? option.key : next[i]!.activeKey;
    const node = pool.find((o) => o.key === key)!;
    path.push(node);
    pool = node.children ?? [];
  }
  setValue(option.key, path);
  setOpen(false);
  return next;
}

async function handleKeyDown(event: Event) {
  const kb = event as KeyboardEvent;
  // 异步路径（await pick）之后原生事件的 currentTarget 已被置空，先缓存容器
  const container = kb.currentTarget as HTMLElement;
  const target = kb.target as HTMLElement;
  if (!target.hasAttribute("data-cascader-key")) return;
  const depth = Number(target.getAttribute("data-cascader-depth"));
  const column = columns.value[depth];
  const index = column!.options.findIndex((o) => o.key === target.getAttribute("data-cascader-key"));
  // 焦点移动只在本级联面板内进行，避免多实例 key 碰撞时跨面板跳焦点
  const focusIn = (d: number, key: string) => {
    container.querySelector<HTMLElement>(
      `[data-cascader-key="${key}"][data-cascader-depth="${d}"]`,
    )?.focus();
  };
  if (kb.key === "ArrowDown") {
    kb.preventDefault();
    const next = column!.options[(index + 1) % column!.options.length]!;
    focusIn(depth, next.key);
  } else if (kb.key === "ArrowUp") {
    kb.preventDefault();
    const next = column!.options[(index - 1 + column!.options.length) % column!.options.length]!;
    focusIn(depth, next.key);
  } else if (kb.key === "ArrowRight") {
    kb.preventDefault();
    // 右键：进入当前项子级，聚焦新列首项（pick 等待 DOM 提交后再找目标）
    const current = column!.options[index]!;
    let focusCols = columns.value;
    if (current.children?.length) focusCols = await pick(current, depth);
    const deeper = focusCols[depth + 1];
    const focusTarget = deeper?.activeKey ?? deeper?.options[0]?.key;
    if (focusTarget) focusIn(depth + 1, focusTarget);
  } else if (kb.key === "ArrowLeft") {
    kb.preventDefault();
    if (depth > 0) {
      const parentKey = columns.value[depth - 1]!.activeKey;
      if (parentKey) focusIn(depth - 1, parentKey);
    }
  } else if (kb.key === "Enter" || kb.key === " ") {
    kb.preventDefault();
    await pick(column!.options[index]!, depth);
  }
}
</script>

<template>
  <span :class="cx('ax-cascader', attrs.class as string)">
    <button
      :id="triggerId"
      ref="triggerRef"
      type="button"
      aria-haspopup="tree"
      :aria-expanded="open"
      class="ax-cascader__trigger"
      :disabled="props.disabled"
      @click="setOpen(!open)"
    >
      <span :class="cx('ax-cascader__label', { 'ax-cascader__label--placeholder': !selectedPath })">
        <template v-if="selectedPath">
          <span class="ax-cascader__path">{{ selectedPath.slice(0, -1).map((n) => n.title).join(" / ") }} / </span>
          {{ selectedPath[selectedPath.length - 1]!.title }}
        </template>
        <template v-else>{{ props.placeholder }}</template>
      </span>
      <Icon name="down" size="sm" aria-hidden="true" />
    </button>
    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        :data-floating-root="floating.rootId"
        :data-placement="floating.placementAttr"
        :style="floating.panelStyle"
        :class="
          cx(
            'ax-floating',
            'ax-floating--dropdown',
            { 'ax-floating--hidden': !floating.visible },
            'ax-cascader__panel',
            attrs.class as string,
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <div class="ax-cascader__columns" role="tree" @keydown="handleKeyDown">
          <div v-for="(column, depth) in columns" :key="depth" role="group" :aria-label="`第 ${depth + 1} 列`" class="ax-cascader__column">
            <button
              v-for="option in column.options"
              :key="option.key"
              type="button"
              role="treeitem"
              :aria-level="depth + 1"
              :aria-expanded="option.children?.length ? 'true' : undefined"
              :data-cascader-key="option.key"
              :data-cascader-depth="depth"
              tabindex="0"
              :class="
                cx('ax-cascader__option', {
                  'ax-cascader__option--active': column.activeKey === option.key || (selectedPath ? selectedPath[depth]?.key === option.key : false),
                  'ax-cascader__option--disabled': option.disabled,
                })
              "
              @click="pick(option, depth)"
            >
              <span class="ax-cascader__title">{{ option.title }}</span>
              <Icon v-if="option.children?.length" name="right" size="sm" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </span>
</template>
