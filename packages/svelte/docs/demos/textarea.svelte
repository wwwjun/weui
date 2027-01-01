<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Textarea } from "../../src/index";

  const code1 = `<Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />`;
</script>

<Demo title="基本用法" {code1}>
  <Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />
</Demo>
