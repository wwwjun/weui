<script lang="ts">
  /** 测试夹具：CheckGroup，label 可为纯文字或富内容 */
  import CheckGroup from "./CheckGroup.svelte";
  import type { Snippet } from "svelte";

  interface Props {
    label?: string;
    /** 用 <strong> 富内容作为标签 */
    richLabel?: boolean;
    orientation?: "horizontal" | "vertical";
    id?: string;
    title?: string;
    testId?: string;
    style?: string;
    ariaLabelledby?: string;
    children?: Snippet;
  }

  let { label, richLabel = false, orientation, id, title, testId, style, ariaLabelledby, children }: Props =
    $props();

  const passthrough = $derived({
    ...(label !== undefined && !richLabel ? { label } : {}),
    ...(label !== undefined && richLabel ? { label: undefined } : {}),
    ...(orientation !== undefined ? { orientation } : {}),
    ...(id !== undefined ? { id } : {}),
    ...(title !== undefined ? { title } : {}),
    ...(testId !== undefined ? { "data-testid": testId } : {}),
    ...(style !== undefined ? { style } : {}),
    ...(ariaLabelledby !== undefined ? { "aria-labelledby": ariaLabelledby } : {}),
  });
</script>

{#snippet strongLabel()}<strong>通知方式</strong>{/snippet}

{#if richLabel}
  <CheckGroup {...passthrough} label={strongLabel}>{@render children?.()}</CheckGroup>
{:else}
  <CheckGroup {...passthrough}>{@render children?.()}</CheckGroup>
{/if}
