<script lang="ts">
  import { categories, componentMeta } from "../registry";

  const metaOf = (id: string) => componentMeta[id];
</script>

<h1>组件总览</h1>
<p class="doc-lead">
  68 个导出组件，按 WeUI-skill 规范包的 58 类组件契约组织（部分页面包含多个导出，如 Typography 与 FloatButton）。
</p>
{#each categories as cat (cat.id)}
  <section>
    <h2 style="padding: 0">{cat.title}</h2>
    <ul class="doc-overview-grid">
      {#each cat.components as id (id)}
        <li>
          <a href={"#/components/" + id}>
            <strong>{metaOf(id)?.title || id}</strong>
            <span>{metaOf(id)?.subtitle}</span>
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/each}
