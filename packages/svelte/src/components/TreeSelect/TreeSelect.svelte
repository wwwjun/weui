<script module lang="ts">
  import type { TreeNode } from "../Tree/Tree.svelte";


  export interface TreeSelectProps extends Record<string, unknown> {
    /** 树数据 */
    data: TreeNode[];
    /** 选中节点 key */
    value?: string;
    defaultValue?: string;
    onChange?: (key: string) => void;
    disabled?: boolean;
    placeholder?: string;
    id?: string;
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * TreeSelect：树形下拉面板（2px 圆角、1px 边）；触发器显示选中项；
   * Esc 关闭；面板内复用 Tree 的键盘漫游。
   */
  import Icon from "../Icon/Icon.svelte";
  import Floating from "../Floating.svelte";
  import Tree from "../Tree/Tree.svelte";
  import { cx } from "../../utils";

  let {
    data,
    value: valueProp,
    // svelte-ignore state_referenced_locally
    defaultValue,
    onChange,
    disabled = false,
    placeholder = "请选择",
    id,
    class: className,
  }: TreeSelectProps = $props();

  const autoId = $props.id();
  const triggerId = $derived(id ?? `ax-treeselect-${autoId}`);

  let triggerEl = $state<HTMLButtonElement | null>(null);
  // svelte-ignore state_referenced_locally
  let inner = $state<string | undefined>(defaultValue);
  let open = $state(false);
  const value = $derived(valueProp !== undefined ? valueProp : inner);

  /** 已选路径可视化：面板中高亮路径，面板外路径灰化（title 上附带祖先） */
  function labelOf(key: string): { label: string; path: string[] } | null {
    const find = (nodes: TreeNode[], trail: TreeNode[]): TreeNode[] | null => {
      for (const node of nodes) {
        if (node.key === key) return [...trail, node];
        if (node.children?.length) {
          const found = find(node.children, [...trail, node]);
          if (found) return found;
        }
      }
      return null;
    };
    const path = find(data, []);
    if (!path) return null;
    return { label: path[path.length - 1]!.title, path: path.map((n) => n.title) };
  }

  /** 选中节点的祖先链（含自身）：面板每次打开重挂 Tree，需展开整条路径才能回显选中项 */
  function ancestorKeysOf(key: string): string[] {
    const walk = (nodes: TreeNode[], trail: string[]): string[] | null => {
      for (const node of nodes) {
        if (node.key === key) return [...trail, node.key];
        if (node.children?.length) {
          const found = walk(node.children, [...trail, node.key]);
          if (found) return found;
        }
      }
      return null;
    };
    return walk(data, []) ?? [];
  }

  const shown = $derived(value ? labelOf(value) : null);
</script>

<span class={cx("ax-treeselect", className)}>
  <button
    bind:this={triggerEl}
    id={triggerId}
    type="button"
    aria-haspopup="tree"
    aria-expanded={open}
    class="ax-treeselect__trigger"
    {disabled}
    onclick={() => (open = !open)}
  >
    <span class={cx("ax-treeselect__label", { "ax-treeselect__label--placeholder": !shown })}>
      {#if shown}
        <!-- 已选路径可视化：祖先弱化、当前项正常 -->
        {#if shown.path.length > 1}
          <span class="ax-treeselect__path">{shown.path.slice(0, -1).join(" / ")} /</span>
        {/if}
        {shown.label}
      {:else}
        {placeholder}
      {/if}
    </span>
    <Icon name="down" size="sm" aria-hidden="true" />
  </button>
  <Floating
    open={open}
    anchor={triggerEl}
    placement="bottom-start"
    layer="dropdown"
    onClose={() => (open = false)}
    class="ax-treeselect__panel"
  >
    <Tree
      {data}
      selectedKey={value}
      defaultExpandedKeys={value ? ancestorKeysOf(value) : []}
      onSelect={(key) => {
        inner = key;
        onChange?.(key);
        open = false;
      }}
    />
  </Floating>
</span>
