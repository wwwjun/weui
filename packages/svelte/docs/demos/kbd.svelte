<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Kbd } from "../../src/index";

  const code1 = `<Kbd>⌘</Kbd> <Kbd>C</Kbd>`;
</script>

<Demo title="快捷键组合" {code1}>
  <span>复制：</span>
  <Kbd>⌘</Kbd>
  <Kbd>C</Kbd>
</Demo>
