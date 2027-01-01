<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Accordion } from "../../src/index";

  const code1 = `<Accordion items={[\n  { key: "a", title: "什么是雨点皴?", content: "以中锋直点，密集如雨。" },\n  { key: "b", title: "绢本如何保存?", content: "恒温恒湿，避光。" },\n  { key: "c", title: "可以外借吗?", content: "本馆展品概不外借。", disabled: true },\n]} />`;
</script>

<Demo title="基本用法" {code1} block>
  <div style="width: 100%; max-width: 480px">
    <Accordion
      items={[
        { key: "a", title: "什么是雨点皴?", content: "以中锋直点，密集如雨。" },
        { key: "b", title: "绢本如何保存?", content: "恒温恒湿，避光。" },
        { key: "c", title: "可以外借吗?", content: "本馆展品概不外借。", disabled: true },
      ]}
    />
  </div>
</Demo>
