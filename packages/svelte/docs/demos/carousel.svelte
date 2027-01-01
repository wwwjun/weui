<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Carousel } from "../../src/index";

  const code1 = `<Carousel ariaLabel="馆藏轮播">\n  {#snippet slides()}\n    <div style="padding: var(--space-xl); text-align: center">《溪山行旅》</div>\n    <div style="padding: var(--space-xl); text-align: center">《早春图》</div>\n    <div style="padding: var(--space-xl); text-align: center">《千里江山》</div>\n  {/snippet}\n</Carousel>`;
</script>

{#snippet slideA()}
  <div style="padding: var(--space-xl); text-align: center">《溪山行旅》</div>
{/snippet}
{#snippet slideB()}
  <div style="padding: var(--space-xl); text-align: center">《早春图》</div>
{/snippet}
{#snippet slideC()}
  <div style="padding: var(--space-xl); text-align: center">《千里江山》</div>
{/snippet}

<Demo title="基本用法" {code1}>
  <div style="width: 480px">
    <Carousel ariaLabel="馆藏轮播" slides={[slideA, slideB, slideC]} />
  </div>
</Demo>
