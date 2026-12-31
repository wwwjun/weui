/**
 * Tree 纯逻辑（框架无关）：节点类型、勾选三态推导、叶子收集、可见节点展平、勾选切换。
 * 三库 Tree 组件此前各有一份相同实现，现统一到这里。
 */

export interface TreeNode {
  key: string;
  title: string;
  disabled?: boolean;
  children?: TreeNode[];
}

export interface FlatTreeNode {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/**
 * 勾选三态推导：叶子以 checked 集为准；父级「全选 = 子树叶子全勾」「半选 = 部分勾」。
 * 归一化：父级 key 出现在集合中视作其全部叶子勾选。
 */
export interface CheckStates {
  /** 叶子勾选集合（归一化后） */
  leafChecked: Set<string>;
  /** 全选父级 key 集合 */
  allChecked: Set<string>;
  /** 半选父级 key 集合 */
  half: Set<string>;
}

export function computeCheckStates(data: TreeNode[], raw: Set<string>): CheckStates {
  const leafChecked = new Set<string>();
  const allChecked = new Set<string>();
  const half = new Set<string>();
  const collectLeaves = (node: TreeNode, out: Set<string>) => {
    if (node.children?.length) for (const c of node.children) collectLeaves(c, out);
    else out.add(node.key);
  };
  const walk = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      if (node.children?.length) {
        if (raw.has(node.key)) collectLeaves(node, leafChecked);
        else walk(node.children);
      } else if (raw.has(node.key)) {
        leafChecked.add(node.key);
      }
    }
  };
  walk(data);
  const walkStates = (nodes: TreeNode[]): { total: number; checked: number } => {
    let total = 0;
    let checkedCount = 0;
    for (const node of nodes) {
      if (node.children?.length) {
        const sub = walkStates(node.children);
        if (sub.total > 0 && sub.checked === sub.total) allChecked.add(node.key);
        else if (sub.checked > 0) half.add(node.key);
        total += sub.total;
        checkedCount += sub.checked;
      } else {
        total += 1;
        if (leafChecked.has(node.key)) checkedCount += 1;
      }
    }
    return { total, checked: checkedCount };
  };
  walkStates(data);
  return { leafChecked, allChecked, half };
}

/** 收集节点子树内全部叶子 key（勾选联动用） */
export function collectLeavesOf(node: TreeNode, out: string[] = []): string[] {
  if (node.children?.length) for (const c of node.children) collectLeavesOf(c, out);
  else out.push(node.key);
  return out;
}

/** 深度优先展平可见节点（展开的节点才下钻） */
export function flattenVisibleTree(data: TreeNode[], expanded: Set<string>): FlatTreeNode[] {
  const out: FlatTreeNode[] = [];
  const walk = (nodes: TreeNode[], depth: number) => {
    for (const node of nodes) {
      const hasChildren = Boolean(node.children?.length);
      const nodeExpanded = hasChildren && expanded.has(node.key);
      out.push({ node, depth, hasChildren, expanded: nodeExpanded });
      if (nodeExpanded) walk(node.children!, depth + 1);
    }
  };
  walk(data, 0);
  return out;
}

/** 全量展开输出：叶子勾选集 + 全选父级，供受控消费方直接回传 */
export function expandCheckedKeys(data: TreeNode[], leaves: Set<string>): Set<string> {
  const full = new Set(leaves);
  for (const key of computeCheckStates(data, leaves).allChecked) full.add(key);
  return full;
}

/**
 * 勾选切换：子树按「是否已全选」整体翻转，叶子单点翻转；返回应回传的完整勾选集
 * （叶子 + 全选父级）。节点 disabled 时返回 null 表示不处理。
 */
export function toggleTreeNodeCheck(data: TreeNode[], leafChecked: Set<string>, node: TreeNode): Set<string> | null {
  if (node.disabled) return null;
  const leaves = new Set(leafChecked);
  if (node.children?.length) {
    const subtreeLeaves = collectLeavesOf(node);
    const allOn = subtreeLeaves.every((k) => leaves.has(k));
    for (const k of subtreeLeaves) {
      if (allOn) leaves.delete(k);
      else leaves.add(k);
    }
  } else if (leaves.has(node.key)) {
    leaves.delete(node.key);
  } else {
    leaves.add(node.key);
  }
  return expandCheckedKeys(data, leaves);
}
