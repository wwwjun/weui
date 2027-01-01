<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Banner, Link } from "../../src/index";

  const code1 = `<Banner closable storageKey="doc-maintenance">\n  馆藏系统将于本周日 02:00–04:00 停机维护。\n</Banner>\n<Banner variant="success">\n  {#snippet action()}<Link href="#/components/banner">查看公告</Link>{/snippet}\n  新增三卷宋画高清影像已上线。\n</Banner>\n<Banner variant="danger" urgent>\n  网络异常，部分影像暂时无法加载。\n</Banner>`;
</script>

<Demo title="四态与关闭" {code1} block>
  <div style="width: 100%; display: grid; gap: var(--space-sm)">
    <Banner closable storageKey="doc-maintenance">
      馆藏系统将于本周日 02:00–04:00 停机维护。
    </Banner>
    <Banner variant="success">
      {#snippet action()}<Link href="#/components/banner">查看公告</Link>{/snippet}
      新增三卷宋画高清影像已上线。
    </Banner>
    <Banner variant="danger" urgent>
      网络异常，部分影像暂时无法加载。
    </Banner>
  </div>
</Demo>
