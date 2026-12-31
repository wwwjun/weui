import { describe, expect, it } from "vitest";
import {
  collectLeavesOf,
  computeCheckStates,
  expandCheckedKeys,
  flattenVisibleTree,
  toggleTreeNodeCheck,
  type TreeNode,
} from "./tree";

const data: TreeNode[] = [
  {
    key: "a",
    title: "甲",
    children: [
      { key: "a1", title: "甲一" },
      { key: "a2", title: "甲二" },
    ],
  },
  { key: "b", title: "乙" },
  { key: "c", title: "丙", disabled: true },
];

describe("Tree 纯逻辑", () => {
  it("computeCheckStates：父级 key 归一化为全部叶子勾选，并推导全选 / 半选", () => {
    const full = computeCheckStates(data, new Set(["a"]));
    expect([...full.leafChecked].sort()).toEqual(["a1", "a2"]);
    expect([...full.allChecked]).toEqual(["a"]);
    expect([...full.half]).toEqual([]);

    const partial = computeCheckStates(data, new Set(["a1", "b"]));
    expect([...partial.leafChecked].sort()).toEqual(["a1", "b"]);
    expect([...partial.allChecked]).toEqual([]);
    expect([...partial.half]).toEqual(["a"]);
  });

  it("collectLeavesOf / flattenVisibleTree", () => {
    expect(collectLeavesOf(data[0]!)).toEqual(["a1", "a2"]);
    expect(flattenVisibleTree(data, new Set()).map((f) => f.node.key)).toEqual(["a", "b", "c"]);
    expect(flattenVisibleTree(data, new Set(["a"])).map((f) => [f.node.key, f.depth, f.expanded])).toEqual([
      ["a", 0, true],
      ["a1", 1, false],
      ["a2", 1, false],
      ["b", 0, false],
      ["c", 0, false],
    ]);
  });

  it("toggleTreeNodeCheck：子树整体翻转、叶子单点翻转、disabled 忽略、输出含全选父级", () => {
    // 从空集勾选整个子树 → 叶子 + 父级
    const all = toggleTreeNodeCheck(data, new Set(), data[0]!)!;
    expect([...all].sort()).toEqual(["a", "a1", "a2"]);
    // 已全选再点 → 全部取消
    const cleared = toggleTreeNodeCheck(data, new Set(["a1", "a2"]), data[0]!)!;
    expect([...cleared]).toEqual([]);
    // 叶子单点：a1 已选，点 a2 → 补齐 a2 并带出全选父级 a
    const leaf = toggleTreeNodeCheck(data, new Set(["a1"]), data[0]!.children![1]!)!;
    expect([...expandCheckedKeys(data, new Set(["a1", "a2"]))].sort()).toEqual(["a", "a1", "a2"]);
    expect([...leaf].sort()).toEqual(["a", "a1", "a2"]);
    // disabled 不处理
    expect(toggleTreeNodeCheck(data, new Set(), data[2]!)).toBeNull();
  });
});
