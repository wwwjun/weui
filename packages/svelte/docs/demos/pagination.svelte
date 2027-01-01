<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Pagination } from "../../src/index";

  const code1 = `<Pagination total={86} defaultPageSize={10} showJump />`;
  const code2 = `<Pagination total={500} defaultCurrent={9} defaultPageSize={10} />`;
  const code3 = `<Pagination\n  total={86}\n  showTotal={(total, range) => \`第 \${range[0]}-\${range[1]} 条 / 共 \${total} 条\`}\n/>`;
  const code4 = `<Pagination total={86} pageSizeOptions={[10, 20, 50]} />`;
  const code5 = `<Pagination total={8} hideOnSinglePage />`;
</script>

<Demo title="四段式" {code1} block>
  <div style="width: 100%">
    <Pagination total={86} defaultPageSize={10} showJump />
  </div>
</Demo>

<Demo title="折叠与可点省略号" description="超过 7 页折叠；点击「…」向前 / 向后快翻 5 页（hover 显示 « / »），步长可用 ellipsisStep 调整。" {code2} block>
  <div style="width: 100%">
    <Pagination total={500} defaultCurrent={9} defaultPageSize={10} />
  </div>
</Demo>

<Demo title="自定义总数文案" description="showTotal 接收 (total, range)，range 为当前页条目区间。" {code3} block>
  <div style="width: 100%">
    <Pagination total={86} showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条 / 共 ${total} 条`} />
  </div>
</Demo>

<Demo title="自定义每页条数选项" {code4} block>
  <div style="width: 100%">
    <Pagination total={86} pageSizeOptions={[10, 20, 50]} />
  </div>
</Demo>

<Demo title="单页隐藏" description="hideOnSinglePage：只有一页时整个分页不渲染（下方 total=8，无分页）。" {code5} block>
  <div style="width: 100%">
    <Pagination total={8} hideOnSinglePage />
  </div>
</Demo>
