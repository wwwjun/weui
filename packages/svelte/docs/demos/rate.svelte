<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Rate } from "../../src/index";

  const code1 = `<Rate defaultValue={4} ariaLabel="评分" />\n<Rate defaultValue={4} ariaLabel="评分" readOnly />`;
</script>

<Demo title="基本用法" {code1}>
  <Rate defaultValue={4} ariaLabel="评分" />
  <Rate defaultValue={4} ariaLabel="评分" readOnly />
</Demo>
