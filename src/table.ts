/**
 * Table 纯逻辑（框架无关）：展平树形行、列设置持久化、列排序、虚拟滚动窗口、树形勾选辅助。
 * 组件只负责渲染与状态容器，算法在这里统一维护（三库各有一份副本 ≈ 200 行，已收敛到此）。
 */

export interface TableColumn {
  key: string;
  title: string;
  /** 数字列右对齐等宽 */
  align?: "left" | "right";
  /** 建议列宽（px 数字），随列设置持久化顺序仅顺序参与 */
  width?: number;
  /** 固定列：sticky + 渐隐遮罩 */
  fixed?: "left" | "right";
  /** 可排序：点击表头切换升 / 降 / 不排 */
  sorter?: (a: Record<string, unknown>, b: Record<string, unknown>) => number;
}

export interface TableRowData {
  key: string;
  children?: TableRowData[];
  [field: string]: unknown;
}

export interface FlatRow {
  row: TableRowData;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

export interface ColumnSettings {
  order: string[];
  hidden: string[];
}

/** 行数超过该值启用虚拟滚动 */
export const TABLE_VIRTUAL_THRESHOLD = 100;
/** 行高（px）：lg / md */
export const TABLE_ROW_HEIGHT = { lg: 64, md: 48 } as const;
/** 树形缩进（px / 层） */
export const TABLE_INDENT = 24;
/** 虚拟滚动上下预渲染行数 */
export const TABLE_OVERSCAN = 6;

/** 默认按 data.key 取行 key */
export function defaultRowKey(row: TableRowData): string {
  return String(row.key);
}

/** 深度 ≤ 3 的展平（缩进 24/层，规范层级 ≤ 3） */
export function flattenRows(
  rows: TableRowData[],
  expanded: Set<string>,
  depth = 0,
  out: FlatRow[] = [],
): FlatRow[] {
  if (depth > 3) return out;
  for (const row of rows) {
    const hasChildren = Boolean(row.children?.length);
    out.push({ row, depth, hasChildren, expanded: hasChildren && expanded.has(row.key) });
    if (hasChildren && expanded.has(row.key)) flattenRows(row.children!, expanded, depth + 1, out);
  }
  return out;
}

/** 列设置持久化的 localStorage key */
export function tableSettingsKey(settingsKey: string): string {
  return `ax-table:${settingsKey}`;
}

/** 无持久化数据时的默认列设置 */
export function defaultColumnSettings(columns: TableColumn[]): ColumnSettings {
  return { order: columns.map((c) => c.key), hidden: [] };
}

/**
 * 读取列设置：过滤已不存在的列，新增列补到末尾；持久化数据损坏时回落默认。
 */
export function loadSettings(settingsKey: string, columns: TableColumn[]): ColumnSettings {
  try {
    const raw = localStorage.getItem(tableSettingsKey(settingsKey));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ColumnSettings>;
      const order = (parsed.order ?? []).filter((k) => columns.some((c) => c.key === k));
      // 新增列补到末尾
      for (const c of columns) if (!order.includes(c.key)) order.push(c.key);
      return { order, hidden: (parsed.hidden ?? []).filter((k) => columns.some((c) => c.key === k)) };
    }
  } catch {
    /* 损坏的持久化数据按无设置处理 */
  }
  return defaultColumnSettings(columns);
}

/** 写入列设置（失败如隐私模式 / 配额满时静默忽略） */
export function saveSettings(settingsKey: string, settings: ColumnSettings): void {
  try {
    localStorage.setItem(tableSettingsKey(settingsKey), JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

/** 按设置过滤 / 排序后的可见列 */
export function orderedColumns(columns: TableColumn[], settings: ColumnSettings): TableColumn[] {
  const byKey = new Map(columns.map((c) => [c.key, c] as const));
  return settings.order
    .map((k) => byKey.get(k)!)
    .filter(Boolean)
    .filter((c) => !settings.hidden.includes(c.key));
}

/** 按当前排序列与方向排序（无排序时原样返回） */
export function sortRows(
  rows: TableRowData[],
  columns: TableColumn[],
  sortKey: string | null,
  sortDir: "asc" | "desc" | null,
): TableRowData[] {
  if (!sortKey || !sortDir) return rows;
  const column = columns.find((c) => c.key === sortKey);
  if (!column?.sorter) return rows;
  const sorted = [...rows].sort(column.sorter as (a: TableRowData, b: TableRowData) => number);
  return sortDir === "desc" ? sorted.reverse() : sorted;
}

export interface SortState {
  key: string | null;
  dir: "asc" | "desc" | null;
}

/** 点击表头后的下一个排序状态：升 → 降 → 取消；无 sorter 的列不改变当前排序 */
export function nextSortState(current: SortState, column: TableColumn): SortState {
  if (!column.sorter) return current;
  if (current.key !== column.key) return { key: column.key, dir: "asc" };
  if (current.dir === "asc") return { key: column.key, dir: "desc" };
  return { key: null, dir: null };
}

/** 表头 aria-sort 值 */
export function ariaSortOf(current: SortState, key: string): "ascending" | "descending" | undefined {
  if (current.key !== key) return undefined;
  return current.dir === "asc" ? "ascending" : "descending";
}

/** 整棵树的叶子 key（全选按「当前可见顶层行」的整棵子树计） */
export function collectRowLeaves(rows: TableRowData[], rowKey: (row: TableRowData) => string = defaultRowKey): string[] {
  const out: string[] = [];
  const walk = (list: TableRowData[]) => {
    for (const row of list) {
      if (row.children?.length) walk(row.children);
      else out.push(rowKey(row));
    }
  };
  walk(rows);
  return out;
}

/** 某一行子树内的全部叶子 key */
export function subtreeLeafKeys(row: TableRowData, rowKey: (row: TableRowData) => string = defaultRowKey): string[] {
  const out: string[] = [];
  const walk = (r: TableRowData) => {
    if (r.children?.length) r.children.forEach(walk);
    else out.push(rowKey(r));
  };
  walk(row);
  return out;
}

/** 行勾选态：全未选 false、全选 true、部分勾选 "mixed" */
export function rowCheckState(
  row: TableRowData,
  selected: Set<string>,
  rowKey: (row: TableRowData) => string = defaultRowKey,
): boolean | "mixed" {
  const keys = subtreeLeafKeys(row, rowKey);
  const n = keys.filter((k) => selected.has(k)).length;
  return n === 0 ? false : n === keys.length ? true : "mixed";
}

/** 批量切换一组 key：若已全部选中则全部取消，否则全部选中 */
export function toggleKeys(selected: Set<string>, keys: string[]): Set<string> {
  const next = new Set(selected);
  const allIn = keys.every((k) => next.has(k));
  for (const k of keys) {
    if (allIn) next.delete(k);
    else next.add(k);
  }
  return next;
}

/** 单个展开 key 的切换 */
export function toggleKey(set: Set<string>, key: string): Set<string> {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

export interface VirtualWindow {
  start: number;
  end: number;
  virtual: boolean;
}

/** 虚拟滚动可见窗口：总行数 > 100 才启用；行高恒定，视口高度缺省按 600 保底 */
export function virtualWindow(
  total: number,
  opts: { scrollTop: number; viewportH: number; rowH: number },
): VirtualWindow {
  const virtual = total > TABLE_VIRTUAL_THRESHOLD;
  if (!virtual) return { start: 0, end: total, virtual: false };
  const { scrollTop, viewportH, rowH } = opts;
  const start = Math.max(0, Math.floor(scrollTop / rowH) - TABLE_OVERSCAN);
  const end = Math.min(total, Math.ceil((scrollTop + Math.max(viewportH, 600)) / rowH) + TABLE_OVERSCAN);
  return { start, end, virtual: true };
}
