<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { PageToken } from "@weui-skill/core";

  export type { PageToken };

  export interface PaginationProps extends Record<string, unknown> {
    total: number;
    /** 受控当前页（从 1 起） */
    current?: number;
    defaultCurrent?: number;
    /** 受控每页条数 */
    pageSize?: number;
    defaultPageSize?: number;
    pageSizeOptions?: number[];
    /** 页码或每页条数变化时回调 */
    onChange?: (page: number, pageSize: number) => void;
    /** 页码折叠阈值，默认 7 */
    foldAfter?: number;
    /** 是否显示跳转输入，默认显示 */
    showJump?: boolean;
    /** 跳转输入的可访问名称 */
    jumpLabel?: string;
    /** 自定义总数文案；缺省为「共 N 条」 */
    showTotal?: (total: number, range: [number, number]) => string;
    /** 只有一页时隐藏整个分页，默认 false */
    hideOnSinglePage?: boolean;
    /** 省略号点击步长（向前 / 向后翻），0 表示不可点，默认 5 */
    ellipsisStep?: number;
    class?: string;
  }

  const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];
</script>

<script lang="ts">
  /**
   * Pagination · 文字页码 + 1px 下划线标当前；
   * 组成：总数 → 竖线 → 页码组 → 竖线 → 每页条数 → 竖线 → 跳转；> 7 页折叠。
   * 每页条数为 Dropdown 下拉（当前项勾选）；跳转输入为下划线风格；各控件高度与页码文字对齐。
   * 省略号可点击（步长默认 5），hover 显示快速翻页方向；hideOnSinglePage 单页隐藏。
   */
  import Dropdown from "../Dropdown/Dropdown.svelte";
  import Icon from "../Icon/Icon.svelte";
  import { cx } from "../../utils";
  import { buildPages, clampPage, ellipsisInfo, pageCount, pageRange } from "@weui-skill/core";

  let {
    total,
    current,
    defaultCurrent = 1,
    pageSize,
    defaultPageSize = 10,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    onChange,
    foldAfter = 7,
    showJump = true,
    jumpLabel = "跳转到指定页",
    showTotal,
    hideOnSinglePage = false,
    ellipsisStep = 5,
    class: className,
  }: PaginationProps = $props();

  // svelte-ignore state_referenced_locally
  let innerPage = $state(defaultCurrent);
  // svelte-ignore state_referenced_locally
  let innerSize = $state(defaultPageSize);
  let jumpDraft = $state("");

  const size = $derived(pageSize ?? innerSize);
  const count = $derived(pageCount(total, size));
  const page = $derived(clampPage(current ?? innerPage, count));

  const go = (next: number, nextSize = size) => {
    const clamped = clampPage(next, pageCount(total, nextSize));
    if (current === undefined) innerPage = clamped;
    onChange?.(clamped, nextSize);
  };

  const changeSize = (nextSize: number) => {
    if (pageSize === undefined) innerSize = nextSize;
    // 条数变化后当前页可能越界，回到第 1 页
    if (current === undefined) innerPage = 1;
    onChange?.(1, nextSize);
  };

  function handleJump(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    const value = Number.parseInt(jumpDraft, 10);
    if (Number.isFinite(value)) go(value);
    jumpDraft = "";
  }

  const hidden = $derived(hideOnSinglePage && count <= 1);
  const tokens = $derived(buildPages(page, count, foldAfter));
  const range = $derived(pageRange(total, page, size));
  const totalNode = $derived(showTotal ? showTotal(total, range) : `共 ${total} 条`);

  /** 省略号渲染模型：null 表示纯省略号（不可跳），否则为可点击的快速翻页 */
  function ellipsisJump(index: number): { side: "left" | "right"; target: number; back: number; forward: number } | null {
    const info = ellipsisInfo(tokens, index, page, count, ellipsisStep);
    return info.canJump ? { side: info.side, target: info.target, back: info.back, forward: info.forward } : null;
  }

  type RenderToken =
    | { key: string; kind: "page"; page: number }
    | { key: string; kind: "static" }
    | { key: string; kind: "jump"; side: "left" | "right"; target: number; back: number; forward: number };

  /** 折叠页码序列转渲染模型（省略号按方向归一为纯省略号或快速翻页按钮） */
  const rendered = $derived<RenderToken[]>(
    tokens.map((token, index) => {
      if (token !== "ellipsis") return { key: String(token), kind: "page" as const, page: token };
      const jump = ellipsisJump(index);
      if (!jump) return { key: `e${index}`, kind: "static" as const };
      return { key: `e${index}`, kind: "jump" as const, ...jump };
    }),
  );
</script>

{#snippet checkIcon()}
  <Icon name="check" size="sm" />
{/snippet}

{#if !hidden}
  <nav aria-label="分页" class={cx("ax-pagination", className)}>
    <span class="ax-pagination__total">{totalNode}</span>
    <span class="ax-pagination__sep" aria-hidden="true"></span>

    <button
      type="button"
      class="ax-pagination__nav"
      aria-label="上一页"
      disabled={page <= 1}
      onclick={() => go(page - 1)}
    >
      上一页
    </button>

    {#each rendered as rt (rt.key)}
      {#if rt.kind === "page"}
        <button
          type="button"
          class={cx("ax-pagination__page", rt.page === page && "is-current")}
          aria-current={rt.page === page ? "page" : undefined}
          onclick={() => go(rt.page)}
        >
          {rt.page}
        </button>
      {:else if rt.kind === "static"}
        <span class="ax-pagination__ellipsis" aria-hidden="true">…</span>
      {:else}
        <button
          type="button"
          class={cx("ax-pagination__ellipsis", "ax-pagination__ellipsis--jump")}
          data-side={rt.side}
          title={rt.side === "left" ? `前 ${rt.back} 页` : `后 ${rt.forward} 页`}
          aria-label={rt.side === "left" ? `向前 ${rt.back} 页` : `向后 ${rt.forward} 页`}
          onclick={() => go(rt.target)}
        >
          <span class="ax-pagination__ellipsis-dots" aria-hidden="true">…</span>
          <span class="ax-pagination__ellipsis-arrow" aria-hidden="true">
            {rt.side === "left" ? "«" : "»"}
          </span>
        </button>
      {/if}
    {/each}

    <button
      type="button"
      class="ax-pagination__nav"
      aria-label="下一页"
      disabled={page >= count}
      onclick={() => go(page + 1)}
    >
      下一页
    </button>

    <span class="ax-pagination__sep" aria-hidden="true"></span>
    <Dropdown
      arrow
      items={pageSizeOptions.map((option) => ({
        key: String(option),
        label: `${option} 条/页`,
        icon: option === size ? checkIcon : undefined,
      }))}
      onSelect={(key) => changeSize(Number(key))}
    >
      {#snippet trigger(open, toggle)}
        <button
          type="button"
          class="ax-pagination__size"
          aria-label="每页条数"
          aria-haspopup="menu"
          aria-expanded={open}
          onclick={toggle}
        >
          {`${size} 条/页`}
        </button>
      {/snippet}
    </Dropdown>

    {#if showJump}
      <span class="ax-pagination__sep" aria-hidden="true"></span>
      <label class="ax-pagination__jump-label">
        <span>跳至</span>
        <input
          type="number"
          class="ax-pagination__jump"
          aria-label={jumpLabel}
          min={1}
          max={count}
          value={jumpDraft}
          placeholder={`${page}`}
          oninput={(event) => (jumpDraft = event.currentTarget.value)}
          onkeydown={handleJump}
        />
        <span>页</span>
      </label>
    {/if}
  </nav>
{/if}
