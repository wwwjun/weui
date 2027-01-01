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

  const SITES = [
    { id: "hub", name: "生态总览", desc: "规范包与全部站点入口" },
    { id: "react", name: "WeUI React", desc: "React 组件库文档" },
    { id: "vue", name: "WeUI Vue", desc: "Vue 3 组件库文档" },
    { id: "svelte", name: "WeUI Svelte", desc: "Svelte 5 组件库文档" },
    { id: "core", name: "WeUI Core", desc: "核心层 · 13 个纯逻辑模块" },
    { id: "styles", name: "WeUI Styles", desc: "样式单一来源与实时预览" },
  ] as const;

  type SiteId = (typeof SITES)[number]["id"];

  /** 切换到其它站点；在三个组件库之间切换时保留当前路由（同一组件页 / 指南页） */
  function siteHref(id: SiteId) {
    if (id === "hub") return "../";
    if (id === "svelte") return route ? `#/${route}` : "#/";
    const hash = route && (id === "react" || id === "vue") ? `#/${route}` : "";
    return `../${id}/${hash}`;
  }

  let switcherOpen = $state(false);
  let switcherEl = $state<HTMLDivElement | null>(null);

  function onWindowClick(event: MouseEvent) {
    if (switcherOpen && switcherEl && !switcherEl.contains(event.target as Node)) switcherOpen = false;
  }
  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") switcherOpen = false;
  }
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

<header class="doc-header">
  <a class="doc-logo" href="#/">
    WeUI Svelte <small>宋代美学 · Svelte 5 组件库</small>
  </a>
  <div class="doc-header-right">
    <div class="doc-switcher" bind:this={switcherEl}>
      <button
        type="button"
        class="doc-switcher-btn"
        aria-haspopup="menu"
        aria-expanded={switcherOpen}
        aria-label="切换站点"
        onclick={() => (switcherOpen = !switcherOpen)}
      >
        站点<span class="doc-switcher-caret" aria-hidden="true">▾</span>
      </button>
      {#if switcherOpen}
        <div class="doc-switcher-menu" role="menu" aria-label="切换站点">
          {#each SITES as site (site.id)}
            <a
              role="menuitem"
              href={siteHref(site.id)}
              class={`doc-switcher-item${site.id === "svelte" ? " is-current" : ""}`}
              aria-current={site.id === "svelte" ? "page" : undefined}
              onclick={() => (switcherOpen = false)}
            >
              <span class="doc-switcher-name">
                {site.name}
                {#if site.id === "svelte"}<span class="doc-switcher-flag">当前</span>{/if}
              </span>
              <span class="doc-switcher-desc">{site.desc}</span>
            </a>
          {/each}
        </div>
      {/if}
    </div>
    <a class="doc-github" href="https://github.com/wwwjun/weui" target="_blank" rel="noreferrer">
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
