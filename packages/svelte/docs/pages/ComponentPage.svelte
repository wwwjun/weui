<script lang="ts">
  import ApiBlocks from "../blocks/ApiBlocks.svelte";
  import Demo from "../blocks/Demo.svelte";
  import PrevNext from "../PrevNext.svelte";
  import { componentMeta } from "../registry";
  import { docs } from "../content";

  let { id }: { id: string } = $props();

  const doc = $derived(docs[id]);
  const meta = $derived(componentMeta[id]);
  const Demos = $derived(doc?.demos);
</script>

{#if !doc}
  <h1>{meta?.title || id}</h1>
  <p class="doc-lead">该组件的文档尚未编写。</p>
{:else}
  <h1>{doc.title}</h1>
  <p class="doc-lead">{doc.subtitle}{doc.description ? " · " + doc.description : ""}</p>
  <Demos />
  <h2>API</h2>
  <ApiBlocks sections={doc.api} />
  <PrevNext currentId={id} />
{/if}
