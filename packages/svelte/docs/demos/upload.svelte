<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Upload } from "../../src/index";

  const code1 = `<Upload hint="或拖拽文件到此处" multiple onPick={(files) => console.log(files)} />`;
</script>

<Demo title="基本用法" {code1} block>
  <div style="width: 100%">
    <Upload hint="或拖拽文件到此处" multiple onPick={() => undefined} />
  </div>
</Demo>
