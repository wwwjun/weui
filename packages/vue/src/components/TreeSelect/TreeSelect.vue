<script setup lang="ts">
/**
 * TreeSelect：树形下拉面板（2px 圆角、1px 边）；触发器显示选中项（祖先弱化路径）；
 * Esc 关闭；面板内复用 Tree 的键盘漫游。v-model:value 受控/非受控两用。
 */
import { computed, ref, useAttrs, useId } from "vue";
import { useFloating } from "../_floating";
import { cx } from "../../utils";
import Icon from "../Icon/Icon.vue";
import Tree from "../Tree/Tree.vue";
import type { TreeNode } from "../Tree/Tree.vue";

export interface TreeSelectProps {
  /** 树数据 */
  data: TreeNode[];
  disabled?: boolean;
  placeholder?: string;
  /** 非受控初始选中 key */
  defaultValue?: string;
}

const props = withDefaults(defineProps<TreeSelectProps>(), { disabled: false, placeholder: "请选择" });

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();
const emit = defineEmits<{ change: [key: string] }>();

const model = defineModel<string>("value");
const inner = ref<string | undefined>(props.defaultValue);
const value = computed(() => model.value ?? inner.value);

const open = ref(false);
const panelRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);

const ownId = useId();
const triggerId = computed(() => ((attrs.id as string | undefined) ?? `ax-treeselect-${ownId}`) as string);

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

/** 已选路径可视化：返回 label 与祖先标题链 */
const shown = computed(() => {
  if (!value.value) return null;
  const find = (nodes: TreeNode[], trail: TreeNode[]): TreeNode[] | null => {
    for (const node of nodes) {
      if (node.key === value.value) return [...trail, node];
      if (node.children?.length) {
        const found = find(node.children, [...trail, node]);
        if (found) return found;
      }
    }
    return null;
  };
  const path = find(props.data, []);
  if (!path) return null;
  return { label: path[path.length - 1]!.title, path: path.map((n) => n.title) };
});

/** 选中节点的祖先链（含自身）：面板每次打开需展开整条路径才能回显选中项 */
const defaultExpandedKeys = computed(() => {
  if (!value.value) return [];
  const walk = (nodes: TreeNode[], trail: string[]): string[] | null => {
    for (const node of nodes) {
      if (node.key === value.value) return [...trail, node.key];
      if (node.children?.length) {
        const found = walk(node.children, [...trail, node.key]);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(props.data, []) ?? [];
});

function onSelect(key: string) {
  if (model.value === undefined) inner.value = key;
  else model.value = key;
  emit("change", key);
  setOpen(false);
}
</script>

<template>
  <span :class="cx('ax-treeselect', attrs.class as string)">
    <button
      :id="triggerId"
      ref="triggerRef"
      type="button"
      aria-haspopup="tree"
      :aria-expanded="open"
      class="ax-treeselect__trigger"
      :disabled="props.disabled"
      @click="setOpen(!open)"
    >
      <span :class="cx('ax-treeselect__label', { 'ax-treeselect__label--placeholder': !shown })">
        <template v-if="shown">
          <!-- 已选路径可视化：祖先弱化、当前项正常 -->
          <span v-if="shown.path.length > 1" class="ax-treeselect__path">{{ shown.path.slice(0, -1).join(" / ") }} /</span>
          {{ shown.label }}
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
            'ax-treeselect__panel',
            attrs.class as string,
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <Tree
          :data="props.data"
          :selected-key="value"
          :default-expanded-keys="defaultExpandedKeys"
          @select="onSelect"
        />
      </div>
    </Teleport>
  </span>
</template>
