<script lang="ts">
  import Shell from "./Shell.svelte";
  import HomePage from "./pages/Home.svelte";
  import QuickStartPage from "./pages/QuickStart.svelte";
  import ThemingPage from "./pages/Theming.svelte";
  import ComponentsOverviewPage from "./pages/ComponentsOverview.svelte";
  import ComponentPage from "./pages/ComponentPage.svelte";
  import { parseHash } from "./router";

  let route = $state(parseHash());

  $effect(() => {
    const onChange = () => {
      route = parseHash();
      // 路由切换回到页首；带 #anchor 的纯页内跳转不触发 hashchange 之外的路由变化
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  });

  const componentId = $derived(route.startsWith("components/") ? route.slice("components/".length) : "");
</script>

{#if route.startsWith("components/")}
  <Shell {route}>
    <ComponentPage id={componentId} />
  </Shell>
{:else if route === "quick-start"}
  <Shell {route}><QuickStartPage /></Shell>
{:else if route === "theming"}
  <Shell {route}><ThemingPage /></Shell>
{:else if route === "components"}
  <Shell {route}><ComponentsOverviewPage /></Shell>
{:else}
  <Shell {route}><HomePage /></Shell>
{/if}
