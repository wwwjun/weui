<script lang="ts">
  import type { Snippet } from "svelte";
  import { Switch, applyTheme, getTheme } from "../src/index";
  import { categories, componentMeta } from "./registry";

  let { route, children }: { route: string; children: Snippet } = $props();

  let query = $state("");
  let dark = $state(getTheme() === "dark");

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        components: q
          ? cat.components.filter(
              (id) =>
                id.toLowerCase().includes(q) ||
                (componentMeta[id]?.subtitle ?? "").includes(query.trim()),
            )
          : cat.components,
      }))
      .filter((cat) => cat.components.length > 0);
  });

  const metaOf = (id: string) => componentMeta[id];
  const navCls = (active: boolean) => ({ "is-active": active });
  const menuCls = (id: string) => ({ "is-active": route === `components/${id}` });
</script>

<header class="doc-header">
  <a class="doc-logo" href="#/">
    WeUI Svelte <small>宋代美学 · Svelte 5 组件库</small>
  </a>
  <nav class="doc-nav" aria-label="站点导航">
    <a href="#/" class={navCls(route === "")}>指南</a>
    <a href="#/components" class={navCls(route.startsWith("components"))}>组件</a>
  </nav>
  <div class="doc-header-right">
    <a class="doc-github" href="https://github.com/wwwjun/WeUI-skill" target="_blank" rel="noreferrer">
      GitHub
    </a>
    <Switch
      checked={dark}
      onchange={(event) => {
        dark = (event.currentTarget as HTMLInputElement).checked;
        applyTheme(dark ? "dark" : "light");
      }}
    >
      深色
    </Switch>
  </div>
</header>
<div class="doc-body">
  <nav class="doc-sidebar" aria-label="文档目录">
    <div class="doc-menu-search">
      <input
        type="search"
        placeholder="搜索组件…"
        aria-label="搜索组件"
        bind:value={query}
      />
    </div>
    <ul class="doc-menu">
      <li><a href="#/" class={navCls(route === "")}>介绍</a></li>
      <li><a href="#/quick-start" class={navCls(route === "quick-start")}>快速上手</a></li>
      <li><a href="#/theming" class={navCls(route === "theming")}>主题定制</a></li>
      <li><a href="#/components" class={navCls(route === "components")}>组件总览</a></li>
    </ul>
    {#each filtered as cat (cat.id)}
      <div>
        <div class="doc-menu-group">
          <span class="doc-menu-group-title">{cat.title}</span>
        </div>
        <ul class="doc-menu">
          {#each cat.components as id (id)}
            <li>
              <a href={"#/components/" + id} class={menuCls(id)}>
                <span>{metaOf(id)?.title || id}</span>
                <span class="doc-menu-zh">{metaOf(id)?.subtitle}</span>
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </nav>
  <main class="doc-main">
    <div class="doc-content">{@render children()}</div>
  </main>
</div>
