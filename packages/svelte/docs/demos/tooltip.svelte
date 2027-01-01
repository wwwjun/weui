<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Tooltip, Button } from "../../src/index";

  const code1 = `<Tooltip title="装裱术语：以薄纸托画心">\n  <Button variant="ghost">悬停提示</Button>\n</Tooltip>`;
</script>

<Demo title="基本用法" {code1}>
  <Tooltip title="装裱术语：以薄纸托画心">
    <Button variant="ghost">悬停提示</Button>
  </Tooltip>
</Demo>
