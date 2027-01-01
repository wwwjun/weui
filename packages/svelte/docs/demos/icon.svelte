<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Icon } from "../../src/index";

  const iconNames = [
    "down", "up", "left", "right", "close", "check", "search", "info", "warning", "error",
    "success", "question", "plus", "minus", "arrow-up", "arrow-left", "arrow-right", "swap",
    "more", "calendar", "clock", "upload", "copy", "edit", "eye", "eye-closed", "refresh",
    "menu", "sort", "caret-up", "caret-down", "file", "image", "trash", "filter", "play",
    "pause", "expand", "collapse", "vertical-align-top", "setting",
  ] as const;

  const code1 = `<Icon name="check" />`;
  const code2 = `<Icon name="search" size="sm" />\n<Icon name="search" />\n<Icon name="search" size="lg" />\n<Icon name="info" aria-label="提示" />`;
</script>

<Demo title="全部图标" {code1} block>
  <div class="doc-demo-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: var(--space-md); width: 100%">
    {#each iconNames as name (name)}
      <div style="display: flex; flex-direction: column; align-items: center; gap: var(--space-xs); font-size: var(--text-xs); color: var(--color-text-muted)">
        <Icon {name} />
        <span>{name}</span>
      </div>
    {/each}
  </div>
</Demo>

<Demo title="尺寸与语义" description="size 分 sm 16 / md 20（默认）/ lg 24；默认 aria-hidden 装饰，带 aria-label 时成为 role=img。" code={code2}>
  <Icon name="search" size="sm" />
  <Icon name="search" />
  <Icon name="search" size="lg" />
  <Icon name="info" aria-label="提示" />
</Demo>
