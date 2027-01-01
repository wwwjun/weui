<script lang="ts">
  import type { Snippet } from "svelte";
  import CodeBlock from "./CodeBlock.svelte";

  /** 演示容器：画布实时渲染（children snippet）+ 底栏切换源码 */
  let {
    title,
    description,
    code,
    block = false,
    children,
  }: {
    title: string;
    description?: string;
    code: string;
    /** 画布改为上下堆叠布局（默认水平居中换行） */
    block?: boolean;
    children: Snippet;
  } = $props();

  let showCode = $state(false);
</script>

<article class="doc-demo">
  <h3 style="margin: var(--space-md) var(--space-lg) 0">{title}</h3>
  {#if description}
    <p style="margin: var(--space-xs) var(--space-lg) 0; color: var(--color-text-muted); font-size: var(--text-sm)">
      {description}
    </p>
  {/if}
  <div class={["doc-demo-canvas", { "is-block": block }]} style="margin-top: var(--space-md)">
    {@render children()}
  </div>
  <div class="doc-demo-footer">
    <button type="button" class="doc-demo-toggle" onclick={() => (showCode = !showCode)}>
      {showCode ? "收起源码" : "查看源码"}
    </button>
  </div>
  {#if showCode}
    <CodeBlock {code} />
  {/if}
</article>
