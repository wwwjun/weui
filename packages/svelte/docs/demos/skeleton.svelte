<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Skeleton } from "../../src/index";

  const code1 = `<Skeleton lines={3} label="加载中" />\n<Skeleton avatar label="加载中" />`;
</script>

<Demo title="两种形态" {code1} block>
  <div style="width: 100%; display: grid; gap: var(--space-md)">
    <Skeleton lines={3} label="加载中" />
    <Skeleton avatar label="加载中" />
  </div>
</Demo>
