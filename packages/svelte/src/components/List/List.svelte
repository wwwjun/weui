<script module lang="ts">
  import type { Snippet } from "svelte";

  /** 行内文本类内容：字符串或 snippet */
  export type ListContent = string | Snippet;

  export interface ListAction {
    key: string;
    label: ListContent;
    onClick?: (event: MouseEvent) => void;
    /** 危险操作转 danger 色 */
    danger?: boolean;
    /** 传 href 渲染为链接 */
    href?: string;
  }

  export interface ListItemData {
    key: string;
    /** 主信息：超长省略 */
    title: ListContent;
    description?: ListContent;
    /** 行尾附加内容（如状态、徽标） */
    extra?: ListContent;
    /** 行内操作：12px 下划线按钮，最多 2 个 */
    actions?: ListAction[];
  }

  export interface ListProps extends Record<string, unknown> {
    items: ListItemData[];
    /** 是否渲染为 aria-labelledby 关联的列表语义（默认普通 ul） */
    class?: string;
  }
</script>

<script lang="ts">
  /**
   * List · 行内边距 20 + 1px 分隔；主信息超长省略；
   * 行内操作 12px 下划线按钮 ≤ 2 个（超出截断），危险项 danger，间距 12。
   */
  import { cx } from "../../utils";

  let { items, class: className }: ListProps = $props();
</script>

<ul class={cx("ax-list", className)}>
  {#each items as item (item.key)}
    <li class="ax-list__item">
      <div class="ax-list__main">
        <div class="ax-list__title">
          {#if typeof item.title === "string"}{item.title}{:else}{@render item.title()}{/if}
        </div>
        {#if item.description !== undefined}
          <div class="ax-list__desc">
            {#if typeof item.description === "string"}{item.description}{:else}{@render item.description()}{/if}
          </div>
        {/if}
      </div>
      {#if item.extra !== undefined}
        <div class="ax-list__extra">
          {#if typeof item.extra === "string"}{item.extra}{:else}{@render item.extra()}{/if}
        </div>
      {/if}
      {#if item.actions && item.actions.length > 0}
        <div class="ax-list__actions">
          {#each item.actions.slice(0, 2) as action (action.key)}
            {#if action.href}
              <a
                class={cx("ax-list__action", action.danger && "ax-list__action--danger")}
                href={action.href}
                onclick={(e) => action.onClick?.(e)}
              >
                {#if typeof action.label === "string"}{action.label}{:else}{@render action.label()}{/if}
              </a>
            {:else}
              <button
                type="button"
                class={cx("ax-list__action", action.danger && "ax-list__action--danger")}
                onclick={(e) => action.onClick?.(e)}
              >
                {#if typeof action.label === "string"}{action.label}{:else}{@render action.label()}{/if}
              </button>
            {/if}
          {/each}
        </div>
      {/if}
    </li>
  {/each}
</ul>
