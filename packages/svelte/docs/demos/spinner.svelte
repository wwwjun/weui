<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Spinner } from "../../src/index";

  const code1 = `<Spinner size="sm" />\n<Spinner label="正在加载" />`;
</script>

<Demo title="尺寸" description="sm 16 用于按钮内，md 32 用于独立加载。" {code1}>
  <Spinner size="sm" />
  <Spinner label="正在加载" />
</Demo>
