<script lang="ts">
  import type { ApiSection } from "../types";
  import PropsTable from "./PropsTable.svelte";

  /** API 表下的小节序列 */
  let { sections }: { sections: ApiSection[] } = $props();
</script>

{#each sections as sec (sec.section)}
  <section>
    <h3>{sec.section}</h3>
    <PropsTable rows={sec.rows} />
  </section>
{/each}
