<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { AutoComplete } from "../../src/index";

  const code1 = `<AutoComplete\n  options={[\n    { value: "山水画" }, { value: "花鸟册" }, { value: "人物卷" }, { value: "墨竹" },\n  ]}\n  placeholder="输入建议…"\n/>`;
</script>

<Demo title="基本用法" {code1}>
  <AutoComplete
    options={[{ value: "山水画" }, { value: "花鸟册" }, { value: "人物卷" }, { value: "墨竹" }]}
    placeholder="输入建议…"
  />
</Demo>
