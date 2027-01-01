<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { InputNumber } from "../../src/index";

  const code1 = `<InputNumber label="件数" defaultValue={1} min={1} max={9} />`;
</script>

<Demo title="基本用法" {code1}>
  <InputNumber label="件数" defaultValue={1} min={1} max={9} />
</Demo>
