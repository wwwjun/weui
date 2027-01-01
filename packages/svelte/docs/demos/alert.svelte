<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Alert } from "../../src/index";

  const code1 = `<Alert variant="info">\n  {#snippet title()}提示{/snippet}\n  字画修复前需先除尘。\n</Alert>\n<Alert variant="success">\n  {#snippet title()}成功{/snippet}\n  修复申请已受理。\n</Alert>\n<Alert variant="warning">\n  {#snippet title()}注意{/snippet}\n  展厅湿度偏高。\n</Alert>\n<Alert variant="danger" closable>\n  {#snippet title()}湿度超标{/snippet}\n  请立即开启除湿。\n</Alert>`;
</script>

<Demo title="四类状态" {code1} block>
  <div style="width: 100%; display: grid; gap: var(--space-sm)">
    <Alert variant="info">
      {#snippet title()}提示{/snippet}
      字画修复前需先除尘。
    </Alert>
    <Alert variant="success">
      {#snippet title()}成功{/snippet}
      修复申请已受理。
    </Alert>
    <Alert variant="warning">
      {#snippet title()}注意{/snippet}
      展厅湿度偏高。
    </Alert>
    <Alert variant="danger" closable>
      {#snippet title()}湿度超标{/snippet}
      请立即开启除湿。
    </Alert>
  </div>
</Demo>
