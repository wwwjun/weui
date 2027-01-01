<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Empty, Button } from "../../src/index";

  const code1 = `<Empty scene="no-results" title="未找到画卷" description="换个关键词试试" />\n<Empty scene="no-data">\n  {#snippet action()}<Button variant="primary">新建画卷</Button>{/snippet}\n</Empty>`;
</script>

<Demo title="场景与操作" {code1}>
  <Empty scene="no-results" title="未找到画卷" description="换个关键词试试" />
  <Empty scene="no-data">
    {#snippet action()}<Button variant="primary">新建画卷</Button>{/snippet}
  </Empty>
</Demo>
