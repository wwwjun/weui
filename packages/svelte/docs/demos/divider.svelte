<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Divider } from "../../src/index";

  const code1 = `<Divider>或以下方式</Divider>\n<Divider dashed></Divider>\n<div style="display: flex; align-items: center; gap: 12px; height: 24px">\n  <span>左</span>\n  <Divider orientation="vertical"></Divider>\n  <span>右</span>\n</div>`;
</script>

<Demo title="基本用法" {code1}>
  <div style="width: 100%">
    <Divider>或以下方式</Divider>
    <Divider dashed></Divider>
    <div style="display: flex; align-items: center; gap: 12px; height: 24px">
      <span>左</span>
      <Divider orientation="vertical"></Divider>
      <span>右</span>
    </div>
  </div>
</Demo>
