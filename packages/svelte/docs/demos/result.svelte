<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Result, Button } from "../../src/index";

  const code1 = `<Result status="success" title="提交成功" description="修复申请已受理。">\n  {#snippet primaryAction()}<Button variant="primary">查看进度</Button>{/snippet}\n  {#snippet secondaryAction()}<Button>返回列表</Button>{/snippet}\n</Result>`;
  const code2 = `<Result status="404">\n  {#snippet primaryAction()}<Button>返回首页</Button>{/snippet}\n</Result>`;
</script>

<Demo title="成功与失败" {code1} block>
  <div style="width: 100%">
    <Result status="success" title="提交成功" description="修复申请已受理。">
      {#snippet primaryAction()}<Button variant="primary">查看进度</Button>{/snippet}
      {#snippet secondaryAction()}<Button>返回列表</Button>{/snippet}
    </Result>
  </div>
</Demo>

<Demo title="404" {code2} block>
  <div style="width: 100%">
    <Result status="404">
      {#snippet primaryAction()}<Button>返回首页</Button>{/snippet}
    </Result>
  </div>
</Demo>
