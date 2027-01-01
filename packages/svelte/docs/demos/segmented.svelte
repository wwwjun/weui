<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Segmented } from "../../src/index";

  const code1 = `<Segmented ariaLabel="视图"\n  options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }, { value: "bin", label: "回收站" }]} />`;
</script>

<Demo title="基本用法" description="超过 5 项请改用 Select。" {code1}>
  <Segmented ariaLabel="视图" options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }, { value: "bin", label: "回收站" }]} />
</Demo>
