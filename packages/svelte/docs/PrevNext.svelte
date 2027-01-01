<script lang="ts">
  import { componentMeta, allComponentIds } from "./registry";

  /** 组件页底部的上一页 / 下一页 */
  let { currentId }: { currentId: string } = $props();

  const index = $derived(allComponentIds.indexOf(currentId));
  const prev = $derived(index > 0 ? allComponentIds[index - 1] : null);
  const next = $derived(index >= 0 && index < allComponentIds.length - 1 ? allComponentIds[index + 1] : null);
  const name = (id: string) => componentMeta[id]?.title || id;
</script>

{#if index >= 0}
  <div class="doc-prev-next">
    {#if prev}<a href={"#/components/" + prev}>← {name(prev)}</a>{:else}<span></span>{/if}
    {#if next}<a href={"#/components/" + next} style="text-align: right">{name(next)} →</a>{:else}<span></span>{/if}
  </div>
{/if}
