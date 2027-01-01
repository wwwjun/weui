<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface DescriptionsItem {
    key: string;
    label: string | Snippet;
    value: string | Snippet;
    /** 跨列数：默认 1，最大不超过 column；当前行放不下时换行起排 */
    span?: number;
  }

  export type DescriptionsLayout = "horizontal" | "vertical";

  export type DescriptionsSize = "sm" | "md";

  export interface DescriptionsProps extends Record<string, unknown> {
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
    title?: string | Snippet;
    /** 标题行右侧内容 */
    extra?: string | Snippet;
    /** 键的自定义样式 */
    labelStyle?: Record<string, string | number>;
    /** 值的自定义样式 */
    contentStyle?: Record<string, string | number>;
    class?: string;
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

  /** 按行放置：span 截断到 column，当前行放不下则换行起排（短行由占位格补齐，保证 bordered 网格闭合） */
  export function placeRows(items: DescriptionsItem[], column: number): PlacedRow[] {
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
        cells[cells.length - 1]!.lastCol = true;
        rows.push(current);
        current = { cells: [], filled: 0 };
      }
    }
    if (current.cells.length > 0) {
      const cells = current.cells;
      cells[cells.length - 1]!.lastCol = true;
      rows.push(current);
    }
    return rows;
  }
  /** 样式对象转 style 字符串 */
  export function styleToString(style?: Record<string, string | number>): string | undefined {
    if (!style) return undefined;
    return Object.entries(style)
      .map(([key, value]) => `${key.startsWith("--") ? key : key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${value}`)
      .join("; ");
  }
</script>

<script lang="ts">
  /** Descriptions · 描述列表：语义 dl/dt/dd 网格；column 多列、vertical 布局、span 跨列、bordered 表格线 */
  import { cx } from "../../utils";

  let { items, column = 3, layout = "horizontal", bordered = false, size = "md", colon = false, title, extra, labelStyle, contentStyle, class: className }: DescriptionsProps = $props();

  const col = $derived(Math.max(1, Math.floor(column)));
  const rows = $derived(placeRows(items, col));
  const lastRowIndex = $derived(rows.length - 1);
  const showColon = $derived(colon && !bordered);
</script>

<div
  class={cx(
    "ax-descriptions",
    bordered && "ax-descriptions--bordered",
    layout === "vertical" && "ax-descriptions--vertical",
    size === "sm" && "ax-descriptions--sm",
    className,
  )}
>
  {#if title !== undefined || extra !== undefined}
    <div class="ax-descriptions__head">
      {#if title !== undefined}
        <div class="ax-descriptions__title">
          {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
        </div>
      {/if}
      {#if extra !== undefined}
        <div class="ax-descriptions__extra">
          {#if typeof extra === "string"}{extra}{:else}{@render extra()}{/if}
        </div>
      {/if}
    </div>
  {/if}
  <div class="ax-descriptions__list" style={`--desc-cols: ${col}`}>
    {#each rows as row, r (r)}
      {#each row.cells as cell (cell.item.key)}
        <dl
          class={cx(
            "ax-descriptions__cell",
            bordered && cell.lastCol && "ax-descriptions__cell--last-col",
            bordered && r === lastRowIndex && "ax-descriptions__cell--last-row",
          )}
          style={`--desc-span: ${cell.span}`}
        >
          <dt class="ax-descriptions__label" style={styleToString(labelStyle)}>{#if typeof cell.item.label === "string"}{cell.item.label}{:else}{@render cell.item.label()}{/if}{#if showColon}：{/if}</dt>
          <dd class="ax-descriptions__value" style={styleToString(contentStyle)}>
            {#if typeof cell.item.value === "string"}{cell.item.value}{:else}{@render cell.item.value()}{/if}
          </dd>
        </dl>
      {/each}
      {#if bordered && col - row.filled > 0}
        <div
          aria-hidden="true"
          class={cx(
            "ax-descriptions__cell ax-descriptions__cell--fill",
            "ax-descriptions__cell--last-col",
            r === lastRowIndex && "ax-descriptions__cell--last-row",
          )}
          style={`--desc-span: ${col - row.filled}`}
        ></div>
      {/if}
    {/each}
  </div>
</div>
