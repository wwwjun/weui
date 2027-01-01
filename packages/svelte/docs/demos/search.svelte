<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Search } from "../../src/index";

  const code1 = `<Search placeholder="检索画卷" onSearch={(v) => console.log(v)} />\n<Search variant="contained" placeholder="方框形态" />`;
</script>

<Demo title="基本用法" {code1}>
  <Search placeholder="检索画卷" onSearch={() => undefined} />
  <Search variant="contained" placeholder="方框形态" />
</Demo>
