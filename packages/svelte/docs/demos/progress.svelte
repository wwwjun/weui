<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Progress } from "../../src/index";

  const code1 = `<Progress percent={62} showValue />\n<Progress percent={100} stage="已完成" />\n<Progress indeterminate label="上传中" />`;
  const code2 = `<Progress type="circle" percent={62} />`;
</script>

<Demo title="线形" {code1} block>
  <div style="width: 280px; display: grid; gap: var(--space-md)">
    <Progress percent={62} showValue />
    <Progress percent={100} stage="已完成" />
    <Progress indeterminate label="上传中" />
  </div>
</Demo>

<Demo title="环形" {code2}>
  <Progress type="circle" percent={62} />
</Demo>
