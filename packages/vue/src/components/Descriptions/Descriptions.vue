<script setup lang="ts">
/**
 * Descriptions · 描述列表：语义 dl/dt/dd 网格；column 多列、vertical 布局、span 跨列、bordered 表格线。
 * 按行放置：span 截断到 column，当前行放不下则换行起排（短行由占位格补齐，保证 bordered 网格闭合）。
 */
import { computed } from "vue";
import { cx } from "../../utils";

export interface DescriptionsItem {
  key: string;
  label: string;
  value: string;
  /** 跨列数：默认 1，最大不超过 column；当前行放不下时换行起排 */
  span?: number;
}

export type DescriptionsLayout = "horizontal" | "vertical";
export type DescriptionsSize = "sm" | "md";

export interface DescriptionsProps {
  items: DescriptionsItem[];
  /** 每行列数：默认 3；窄屏（<768px）强制单列 */
  column?: number;
  /** 布局：horizontal 键值同行（默认）/ vertical 键上值下 */
  layout?: DescriptionsLayout;
  /** 带边框变体：1px 表格线 + 键列底色（bordered 下不显示冒号） */
  bordered?: boolean;
  /** 密度：md 默认 / sm 紧凑（仅 bordered 单元格内距变化） */
  size?: DescriptionsSize;
  /** 键值间的全角冒号 */
  colon?: boolean;
}

interface PlacedCell {
  item: DescriptionsItem;
  span: number;
  lastCol: boolean;
}

interface PlacedRow {
  cells: PlacedCell[];
  filled: number;
}

function placeRows(items: DescriptionsItem[], column: number): PlacedRow[] {
  const rows: PlacedRow[] = [];
  let current: PlacedRow = { cells: [], filled: 0 };
  for (const item of items) {
    const span = Math.min(Math.max(1, Math.floor(item.span ?? 1)), column);
    if (current.filled + span > column) {
      rows.push(current);
      current = { cells: [], filled: 0 };
    }
    current.cells.push({ item, span, lastCol: false });
    current.filled += span;
    if (current.filled === column) {
      // 行末标记：该行最后一个单元格不再画右线
      const cells = current.cells;
      cells[cells.length - 1].lastCol = true;
      rows.push(current);
      current = { cells: [], filled: 0 };
    }
  }
  if (current.cells.length > 0) {
    const cells = current.cells;
    cells[cells.length - 1].lastCol = true;
    rows.push(current);
  }
  return rows;
}

const props = withDefaults(defineProps<DescriptionsProps>(), {
  column: 3,
  layout: "horizontal",
  bordered: false,
  size: "md",
  colon: false,
});

const col = computed(() => Math.max(1, Math.floor(props.column)));
const rows = computed(() => placeRows(props.items, col.value));
const lastRowIndex = computed(() => rows.value.length - 1);
const showColon = computed(() => props.colon && !props.bordered);
</script>

<template>
  <div
    :class="
      cx(
        'ax-descriptions',
        props.bordered && 'ax-descriptions--bordered',
        props.layout === 'vertical' && 'ax-descriptions--vertical',
        props.size === 'sm' && 'ax-descriptions--sm',
        $attrs.class as string,
      )
    "
  >
    <div v-if="$slots.title || $slots.extra" class="ax-descriptions__head">
      <div v-if="$slots.title" class="ax-descriptions__title"><slot name="title" /></div>
      <div v-if="$slots.extra" class="ax-descriptions__extra"><slot name="extra" /></div>
    </div>
    <div class="ax-descriptions__list" :style="{ '--desc-cols': String(col) }">
      <template v-for="(row, r) in rows" :key="r">
        <dl
          v-for="cell in row.cells"
          :key="cell.item.key"
          :class="
            cx(
              'ax-descriptions__cell',
              props.bordered && cell.lastCol && 'ax-descriptions__cell--last-col',
              props.bordered && r === lastRowIndex && 'ax-descriptions__cell--last-row',
            )
          "
          :style="{ '--desc-span': String(cell.span) }"
        >
          <dt class="ax-descriptions__label">
            {{ cell.item.label }}{{ showColon ? "：" : "" }}
          </dt>
          <dd class="ax-descriptions__value">{{ cell.item.value }}</dd>
        </dl>
        <div
          v-if="props.bordered && col - row.filled > 0"
          :key="`fill-${r}`"
          aria-hidden="true"
          :class="
            cx(
              'ax-descriptions__cell ax-descriptions__cell--fill',
              'ax-descriptions__cell--last-col',
              r === lastRowIndex && 'ax-descriptions__cell--last-row',
            )
          "
          :style="{ '--desc-span': String(col - row.filled) }"
        />
      </template>
    </div>
  </div>
</template>
