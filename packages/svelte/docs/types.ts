import type { Component } from "svelte";

/** 属性表的一行 */
export interface PropRow {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
}

/** 组件 API 的一个分组（API 表下的小节） */
export interface ApiSection {
  section: string;
  rows: PropRow[];
}

/**
 * 一个组件的文档。与 React 版的差异：demo 不再是数据数组（React 用 render() 返回节点），
 * 而是每个组件一个 demos 组件文件（docs/demos/<id>.svelte），内部用 <Demo> 包装器逐个演示
 * ——Svelte 的 snippet 无法经数据传入，实时渲染必须走组件。
 */
export interface DocEntry {
  id: string;
  /** 英文名（菜单主标题） */
  title: string;
  /** 中文名（菜单副标题） */
  subtitle: string;
  description?: string;
  demos: Component;
  api: ApiSection[];
}

export interface ComponentMeta {
  id: string;
  title: string;
  subtitle: string;
  category: string;
}

export interface CategoryMeta {
  id: string;
  title: string;
  components: string[];
}
