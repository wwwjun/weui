import { afterEach, describe, expect, it } from "vitest";
import {
  ariaSortOf,
  collectRowLeaves,
  defaultColumnSettings,
  flattenRows,
  loadSettings,
  nextSortState,
  orderedColumns,
  rowCheckState,
  saveSettings,
  sortRows,
  subtreeLeafKeys,
  toggleKey,
  toggleKeys,
  virtualWindow,
  type TableColumn,
  type TableRowData,
} from "./table";

const columns: TableColumn[] = [
  { key: "name", title: "姓名", sorter: (a, b) => String(a.name).localeCompare(String(b.name)) },
  { key: "age", title: "年龄" },
];

const treeRows: TableRowData[] = [
  {
    key: "a",
    name: "甲",
    children: [
      { key: "a1", name: "甲一" },
      { key: "a2", name: "甲二" },
    ],
  },
  { key: "b", name: "乙" },
];

afterEach(() => localStorage.clear());

describe("Table 纯逻辑", () => {
  it("flattenRows：仅展开的节点下钻，深度上限 3", () => {
    expect(flattenRows(treeRows, new Set()).map((r) => r.row.key)).toEqual(["a", "b"]);
    const flat = flattenRows(treeRows, new Set(["a"]));
    expect(flat.map((r) => [r.row.key, r.depth, r.hasChildren, r.expanded])).toEqual([
      ["a", 0, true, true],
      ["a1", 1, false, false],
      ["a2", 1, false, false],
      ["b", 0, false, false],
    ]);
  });

  it("列设置：读写、过滤失效列、新增列补到末尾、损坏数据回落默认", () => {
    expect(defaultColumnSettings(columns)).toEqual({ order: ["name", "age"], hidden: [] });
    saveSettings("t1", { order: ["age"], hidden: ["gone"] });
    expect(loadSettings("t1", columns)).toEqual({ order: ["age", "name"], hidden: [] });
    localStorage.setItem("ax-table:t2", "{not json");
    expect(loadSettings("t2", columns)).toEqual({ order: ["name", "age"], hidden: [] });
  });

  it("orderedColumns / sortRows / nextSortState / ariaSortOf", () => {
    const settings = { order: ["age", "name"], hidden: ["age"] };
    expect(orderedColumns(columns, settings).map((c) => c.key)).toEqual(["name"]);

    const rows = [
      { key: "1", name: "B" },
      { key: "2", name: "A" },
      { key: "3", name: "C" },
    ];
    expect(sortRows(rows, columns, null, null)).toBe(rows);
    expect(sortRows(rows, columns, "name", "asc").map((r) => r.key)).toEqual(["2", "1", "3"]);
    expect(sortRows(rows, columns, "name", "desc").map((r) => r.key)).toEqual(["3", "1", "2"]);

    const first = nextSortState({ key: null, dir: null }, columns[0]!);
    expect(first).toEqual({ key: "name", dir: "asc" });
    expect(nextSortState(first, columns[0]!)).toEqual({ key: "name", dir: "desc" });
    expect(nextSortState({ key: "name", dir: "desc" }, columns[0]!)).toEqual({ key: null, dir: null });
    // 不可排序列不改变当前状态
    expect(nextSortState(first, columns[1]!)).toBe(first);
    expect(ariaSortOf({ key: "name", dir: "asc" }, "name")).toBe("ascending");
    expect(ariaSortOf({ key: "age", dir: "asc" }, "name")).toBeUndefined();
  });

  it("树形勾选：收集叶子、子树、行勾选态、批量切换", () => {
    expect(collectRowLeaves(treeRows)).toEqual(["a1", "a2", "b"]);
    expect(collectRowLeaves(treeRows, (r) => `k:${r.key}`)).toEqual(["k:a1", "k:a2", "k:b"]);
    expect(subtreeLeafKeys(treeRows[0]!)).toEqual(["a1", "a2"]);
    expect(rowCheckState(treeRows[0]!, new Set())).toBe(false);
    expect(rowCheckState(treeRows[0]!, new Set(["a1"]))).toBe("mixed");
    expect(rowCheckState(treeRows[0]!, new Set(["a1", "a2"]))).toBe(true);
    expect([...toggleKeys(new Set(["a1", "a2"]), ["a1", "a2"])].sort()).toEqual([]);
    expect([...toggleKeys(new Set(["a1"]), ["a1", "a2"])].sort()).toEqual(["a1", "a2"]);
    expect([...toggleKey(new Set(["a"]), "a")]).toEqual([]);
    expect([...toggleKey(new Set(), "a")]).toEqual(["a"]);
  });

  it("virtualWindow：不超过 100 行不启用，超过后按行高与预渲染数切片", () => {
    expect(virtualWindow(100, { scrollTop: 0, viewportH: 0, rowH: 64 })).toEqual({ start: 0, end: 100, virtual: false });
    // 200 行、滚动 640px（第 10 行）、视口 600px：start = 10-6，end = ceil((640+600)/64)+6 = 20+6
    const win = virtualWindow(200, { scrollTop: 640, viewportH: 0, rowH: 64 });
    expect(win).toEqual({ start: 4, end: 26, virtual: true });
    expect(virtualWindow(10, { scrollTop: 999, viewportH: 0, rowH: 64 }).start).toBe(0);
  });
});
