<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Table } from "../../src/index";
  import type { TableColumn, TableRowData } from "../../src/index";

  const basicColumns: TableColumn[] = [
    { key: "title", title: "画作" },
    { key: "author", title: "作者" },
    {
      key: "year",
      title: "年份",
      align: "right",
      sorter: (a: Record<string, unknown>, b: Record<string, unknown>) => Number(a.year) - Number(b.year),
    },
  ];

  const tableRows: TableRowData[] = [
    { key: "r1", title: "溪山行旅", author: "范宽", year: 1000 },
    { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
    { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
    { key: "r4", title: "清明上河图", author: "张择端", year: 1101 },
  ];

  const fixedColumns: TableColumn[] = [
    { key: "title", title: "画作", fixed: "left" },
    { key: "author", title: "作者" },
    { key: "dynasty", title: "朝代" },
    { key: "medium", title: "材质" },
    { key: "size", title: "尺寸" },
    { key: "museum", title: "馆藏" },
    { key: "year", title: "年份", align: "right" },
    { key: "action", title: "操作", fixed: "right" },
  ];

  const fixedRows: TableRowData[] = tableRows.map((r) => ({
    ...r,
    dynasty: "北宋",
    medium: "绢本设色",
    size: "纵 193cm",
    museum: "台北故宫博物院",
    action: "查看",
  }));

  const virtualRows: TableRowData[] = Array.from({ length: 120 }, (_, i) => ({
    key: `r${i}`,
    title: `画卷 ${i + 1}`,
    author: "佚名",
    year: 900 + i,
  }));

  const treeRows: TableRowData[] = [
    { key: "r1", title: "溪山行旅", author: "范宽", year: 1000, children: [{ key: "r1a", title: "仿本 A", author: "佚名", year: 1500 }] },
    { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
    { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
  ];

  const code1 = `<Table\n  columns={[\n    { key: "title", title: "画作" },\n    { key: "author", title: "作者" },\n    { key: "year", title: "年份", align: "right", sorter: (a, b) => Number(a.year) - Number(b.year) },\n  ]}\n  data={data}\n/>`;
  const code2 = `<Table\n  columns={[\n    { key: "title", title: "画作", fixed: "left", width: 140 },\n    ...中间列…\n    { key: "action", title: "操作", fixed: "right" },\n  ]}\n  data={data}\n/>`;
  const code3 = `<Table columns={columns} data={Array.from({ length: 120 }, (_, i) => ({\n  key: \`r\${i}\`, title: \`画卷 \${i + 1}\`, author: "佚名", year: 900 + i,\n}))} />`;
  const code4 = `<Table columns={columns} data={[]} emptyText="暂无画作" />\n<Table columns={columns} data={data} loading />`;
  const code5 = `<Table columns={columns} data={treeRows} selectable defaultSelectedKeys={["r1a"]}\n  settingsKey="doc-table" />`;
</script>

<Demo title="基础用法" description="数字列右对齐等宽，点击表头切换升 / 降 / 不排（aria-sort 三态）。" {code1}>
  <Table columns={basicColumns} data={tableRows} />
</Demo>

<Demo title="固定列（横向滚动）" description="首列与操作列固定：sticky + 分隔线；偏移按表头实际宽度逐列累加，支持多个左 / 右固定列。" {code2} block>
  <div style="width: 100%">
    <Table columns={fixedColumns} data={fixedRows} />
  </div>
</Demo>

<Demo title="虚拟滚动（120 行）" description="行数 > 100 时启用：滚动容器限高 480px，行高恒定，只渲染可视区附近行。" {code3}>
  <Table
    columns={basicColumns}
    data={virtualRows}
  />
</Demo>

<Demo title="加载与空态" description="loading 显示骨架屏；空数据保留表头并显示 emptyText。" {code4}>
  <div style="display: grid; gap: var(--space-lg)">
    <Table columns={basicColumns} data={[]} emptyText="暂无画作" />
    <Table columns={basicColumns} data={tableRows} loading />
  </div>
</Demo>

<Demo title="排序 + 树数据 + 行选择" description="列设置（显示/顺序）通过 settingsKey 持久化，变更时 onSettingsChange 回调提示。" {code5} block>
  <div style="width: 100%">
    <Table
      columns={basicColumns}
      data={treeRows}
      selectable
      defaultSelectedKeys={["r1a"]}
      settingsKey="doc-table"
      size="md"
    />
  </div>
</Demo>
