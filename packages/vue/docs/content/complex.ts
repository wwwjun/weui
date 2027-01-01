import { h } from "vue";
import {
  Calendar, DatePicker, DateRangePicker, Tree, TreeSelect, Cascader, Transfer, Table,
} from "../../src/index";
import type { DocEntry } from "../types";
import type { TableColumn, TableRowData } from "../../src/index";

const treeData = [
  { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
  { key: "yuan", title: "元代" },
];

/** Table demos 共用行数据 */
const tableRows: TableRowData[] = [
  { key: "r1", title: "溪山行旅", author: "范宽", year: 1000 },
  { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
  { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
  { key: "r4", title: "清明上河图", author: "张择端", year: 1101 },
];

const yearSorter = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Number(a.year) - Number(b.year);

const calendar: DocEntry = {
  id: "calendar",
  title: "Calendar",
  subtitle: "日历",
  description: "月视图 7 列：今天描边、选中 action 填充、事件点 4px；完整键盘交互（←→↑↓ / Home/End / PageUp·Down）。",
  demos: [
    {
      title: "基本用法",
      description: "disabledDate 返回 true 的日期可读、不可选。",
      code: `<Calendar default-value="2026-01-15" :events="['2026-01-20']" />`,
      render: () => h(Calendar, { defaultValue: "2026-01-15", events: ["2026-01-20"] }),
    },
  ],
  api: [
    {
      section: "CalendarProps",
      rows: [
        { name: "v-model:value", type: "string", description: "选中的日期（yyyy-mm-dd，本地时区）" },
        { name: "defaultValue", type: "string", description: "非受控初始选中日期" },
        { name: "defaultView", type: "CalendarView", description: "非受控初始视图（年月）；缺省跟随选中日或今天" },
        { name: "events", type: "string[]", description: "事件点：这些日期在数字下显示 4px 圆点" },
        { name: "disabledDate", type: "(date: Date) => boolean", description: "返回 true 的日期禁用（可读、不可选）" },
        { name: "range", type: "[string, string] | null", default: "null", description: "区间高亮：端点按选中样式，中间淡色（RangePicker 联动用）" },
        { name: "nav", type: '"both" | "prev" | "next" | "none"', default: '"both"', description: "导航按钮显示方式" },
        { name: "@change", type: "(date: string) => void", description: "选中变化回调" },
        { name: "@viewChange", type: "(view: CalendarView) => void", description: "翻月视图变化回调" },
      ],
    },
  ],
};

const datePicker: DocEntry = {
  id: "date-picker",
  title: "DatePicker",
  subtitle: "日期选择",
  description: "手输 + Floating 月历面板（复用 Calendar）：Enter / Esc、aria-expanded / aria-haspopup；日历后缀图标，allowClear 悬停清空，disabledDate 禁用日期，events 事件标注。",
  demos: [
    {
      title: "基本用法",
      code: `<DatePicker default-value="2026-01-15" />`,
      render: () => h(DatePicker, { defaultValue: "2026-01-15" }),
    },
    {
      title: "允许清空",
      description: "allowClear：有值时悬停出现清空按钮，清空后 @change 回调空串。",
      code: `<DatePicker allow-clear default-value="2026-01-15" @change="(d) => console.log(d)" />`,
      render: () => h(DatePicker, { defaultValue: "2026-01-15", allowClear: true }),
    },
    {
      title: "禁用日期",
      description: "disabledDate 返回 true 的日期不可选（示例禁用所有周末）。",
      code: `<DatePicker
  default-value="2026-01-15"
  :disabled-date="(d) => d.getDay() === 0 || d.getDay() === 6"
/>`,
      render: () =>
        h(DatePicker, {
          defaultValue: "2026-01-15",
          disabledDate: (d: Date) => d.getDay() === 0 || d.getDay() === 6,
        }),
    },
    {
      title: "事件标注与禁用状态",
      description: "events 在面板月历上标注日期；disabled 整体禁用。",
      code: `<DatePicker default-value="2026-01-15" :events="['2026-01-08', '2026-01-22']" />
<DatePicker disabled placeholder="不可用" />`,
      render: () =>
        h("div", { style: "display: flex; gap: var(--space-lg); align-items: center; flex-wrap: wrap" }, [
          h(DatePicker, { defaultValue: "2026-01-15", events: ["2026-01-08", "2026-01-22"] }),
          h(DatePicker, { disabled: true, placeholder: "不可用" }),
        ]),
    },
  ],
  api: [
    {
      section: "DatePickerProps",
      rows: [
        { name: "v-model:value", type: "string", description: "选中的日期（yyyy-mm-dd）" },
        { name: "defaultValue", type: "string", description: "非受控初始值" },
        { name: "@change", type: "(date: string) => void", description: "选中变化回调；allowClear 清空时回调空串" },
        { name: "events", type: "string[]", description: "透传给面板 Calendar 的事件标注日期" },
        { name: "disabledDate", type: "(date: Date) => boolean", description: "透传给面板 Calendar，返回 true 的日期不可选" },
        { name: "allowClear", type: "boolean", default: "false", description: "有值时悬停显示清空按钮" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "placeholder", type: "string", default: "'yyyy-mm-dd'", description: "占位文字" },
      ],
    },
  ],
};

const rangePicker: DocEntry = {
  id: "range-picker",
  title: "RangePicker",
  subtitle: "日期范围选择",
  description: "单输入框显示 start ~ end，双面板月历联动翻月：第一次选起点、第二次选任意日期即成区间（早于起点时自动交换）；选终点期间悬停预览区间；输入框可手输两个日期 Enter 确认，allowClear 清空。",
  demos: [
    {
      title: "基本用法",
      code: `<DateRangePicker :default-value="['2026-01-05', '2026-01-18']" />`,
      render: () => h(DateRangePicker, { defaultValue: ["2026-01-05", "2026-01-18"] }),
    },
    {
      title: "允许清空与禁用日期",
      description: "allowClear 悬停显示清空按钮；disabledDate 禁用周末。",
      code: `<DateRangePicker
  allow-clear
  :default-value="['2026-01-05', '2026-01-18']"
  :disabled-date="(d) => d.getDay() === 0 || d.getDay() === 6"
/>`,
      render: () =>
        h(DateRangePicker, {
          defaultValue: ["2026-01-05", "2026-01-18"],
          allowClear: true,
          disabledDate: (d: Date) => d.getDay() === 0 || d.getDay() === 6,
        }),
    },
    {
      title: "禁用状态",
      code: `<DateRangePicker disabled :placeholder="['开始日期', '结束日期']" />`,
      render: () => h(DateRangePicker, { disabled: true, placeholder: ["开始日期", "结束日期"] }),
    },
  ],
  api: [
    {
      section: "DateRangePickerProps",
      rows: [
        { name: "v-model:value", type: "[string, string]", description: "选中的区间 [start, end]（yyyy-mm-dd）" },
        { name: "defaultValue", type: "[string, string]", description: "非受控初始区间" },
        { name: "@change", type: "(range: [string, string] | null) => void", description: "区间确认回调；allowClear 清空时回调 null" },
        { name: "disabledDate", type: "(date: Date) => boolean", description: "返回 true 的日期禁用" },
        { name: "allowClear", type: "boolean", default: "false", description: "有值时悬停显示清空按钮" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "placeholder", type: "[string, string] | string", default: "'开始日期 ~ 结束日期'", description: "占位文字；数组以分隔符拼接" },
        { name: "separator", type: "string", default: "'~'", description: "起止分隔符" },
      ],
    },
  ],
};

const tree: DocEntry = {
  id: "tree",
  title: "Tree",
  subtitle: "树形控件",
  description: "扁平渲染 + aria-level：展开箭头为可访问按钮；checkable 父子联动 + 半选 mixed；完整键盘导航。",
  demos: [
    {
      title: "勾选模式",
      code: `<Tree
  :data="treeData"
  :default-expanded-keys="['song']"
  checkable
  :default-checked-keys="['fan']"
/>`,
      render: () =>
        h(Tree, { data: treeData, defaultExpandedKeys: ["song"], checkable: true, defaultCheckedKeys: ["fan"] }),
    },
    {
      title: "单选模式",
      code: `<Tree :data="treeData" default-selected-key="fan" />`,
      render: () => h(Tree, { data: treeData, defaultSelectedKey: "fan" }),
    },
  ],
  api: [
    {
      section: "TreeProps",
      rows: [
        { name: "data", type: "TreeNode[]", required: true, description: "树数据" },
        { name: "v-model:selectedKey", type: "string", description: "选中节点 key（单选，受控）" },
        { name: "defaultSelectedKey", type: "string", description: "非受控初始选中 key" },
        { name: "checkable", type: "boolean", default: "false", description: "勾选：父子联动，父级半选" },
        { name: "v-model:checkedKeys", type: "string[]", description: "勾选 keys（受控）" },
        { name: "defaultCheckedKeys", type: "string[]", description: "非受控初始勾选 keys" },
        { name: "v-model:expandedKeys", type: "string[]", description: "展开 keys（受控）" },
        { name: "defaultExpandedKeys", type: "string[]", description: "非受控初始展开 keys" },
        { name: "@select", type: "(key: string) => void", description: "选中回调" },
        { name: "@check", type: "(keys: string[]) => void", description: "勾选变化回调" },
        { name: "@expand", type: "(keys: string[]) => void", description: "展开变化回调" },
      ],
    },
    {
      section: "TreeNode",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "节点文字" },
        { name: "disabled", type: "boolean", description: "禁用节点" },
        { name: "children", type: "TreeNode[]", description: "子节点；缩进 24/层" },
      ],
    },
  ],
};

const treeSelect: DocEntry = {
  id: "tree-select",
  title: "TreeSelect",
  subtitle: "树选择",
  description: "下划线触发器 + 树面板（复用 Tree）；触发器回显祖先路径弱化。",
  demos: [
    {
      title: "基本用法",
      code: `<TreeSelect :data="treeData" default-value="fan" />`,
      render: () => h(TreeSelect, { data: treeData, defaultValue: "fan" }),
    },
  ],
  api: [
    {
      section: "TreeSelectProps",
      rows: [
        { name: "data", type: "TreeNode[]", required: true, description: "树数据（与 Tree 同构）" },
        { name: "v-model:value", type: "string", description: "选中节点 key（受控）" },
        { name: "defaultValue", type: "string", description: "非受控初始选中 key" },
        { name: "@change", type: "(key: string) => void", description: "选中变化回调" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "placeholder", type: "string", default: "'请选择'", description: "占位文字" },
      ],
    },
  ],
};

const cascader: DocEntry = {
  id: "cascader",
  title: "Cascader",
  subtitle: "级联选择",
  description: "分列面板：activeKey 驱动列展开、已选路径可视化、左右键切列。",
  demos: [
    {
      title: "基本用法",
      code: `<Cascader :options="treeData" />`,
      render: () => h(Cascader, { options: treeData }),
    },
  ],
  api: [
    {
      section: "CascaderProps",
      rows: [
        { name: "options", type: "CascaderOption[]", required: true, description: "级联数据" },
        { name: "v-model:value", type: "string", description: "已选叶子 key（受控）" },
        { name: "defaultValue", type: "string", description: "非受控初始已选叶子 key" },
        { name: "@change", type: "(key, path: string[]) => void", description: "选中回调；path 为祖先 key 路径" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
        { name: "placeholder", type: "string", default: "'请选择'", description: "占位文字" },
      ],
    },
    {
      section: "CascaderOption",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "节点文字" },
        { name: "disabled", type: "boolean", description: "禁用节点" },
        { name: "children", type: "CascaderOption[]", description: "子级" },
      ],
    },
  ],
};

const transfer: DocEntry = {
  id: "transfer",
  title: "Transfer",
  subtitle: "穿梭框",
  description: "双栏 listbox：勾选 → 移动按钮边界禁用；表头 12px 计数 aria-live；禁用项不可移；窄屏上下布局。",
  demos: [
    {
      title: "基本用法",
      code: `<Transfer
  :data="[
    { key: 'shan', title: '山水' },
    { key: 'hua', title: '花鸟' },
    { key: 'ren', title: '人物' },
    { key: 'mo', title: '墨竹' },
  ]"
  :default-target-keys="['mo']"
/>`,
      render: () =>
        h(Transfer, {
          data: [
            { key: "shan", title: "山水" },
            { key: "hua", title: "花鸟" },
            { key: "ren", title: "人物" },
            { key: "mo", title: "墨竹" },
          ],
          defaultTargetKeys: ["mo"],
        }),
    },
  ],
  api: [
    {
      section: "TransferProps",
      rows: [
        { name: "data", type: "TransferItem[]", required: true, description: "全量数据" },
        { name: "v-model:targetKeys", type: "string[]", description: "已选（右栏）keys（受控）" },
        { name: "defaultTargetKeys", type: "string[]", description: "非受控初始已选 keys" },
        { name: "@change", type: "(targetKeys, direction: 'left' | 'right', movedKeys) => void", description: "移动回调" },
        { name: "titles", type: "[string, string]", default: "['未选', '已选']", description: "栏标题" },
        { name: "disabled", type: "boolean", default: "false", description: "禁用" },
      ],
    },
    {
      section: "TransferItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "title", type: "string", required: true, description: "条目文字" },
        { name: "disabled", type: "boolean", description: "禁用项不可移" },
      ],
    },
  ],
};

const table: DocEntry = {
  id: "table",
  title: "Table",
  subtitle: "表格",
  description: "表头 12px 大写 sticky；行高 64/48；排序 aria-sort 三态；行选择全选半选；树数据缩进；>100 行虚拟滚动；列设置持久化 localStorage。",
  demos: [
    {
      title: "基础用法",
      description: "数字列右对齐等宽，点击表头切换升 / 降 / 不排（aria-sort 三态）。",
      code: `<Table
  :columns="[
    { key: 'title', title: '画作' },
    { key: 'author', title: '作者' },
    { key: 'year', title: '年份', align: 'right', sorter: (a, b) => a.year - b.year },
  ]"
  :data="data"
/>`,
      render: () =>
        h(Table, {
          columns: [
            { key: "title", title: "画作" },
            { key: "author", title: "作者" },
            { key: "year", title: "年份", align: "right" as const, sorter: yearSorter },
          ] as TableColumn[],
          data: tableRows,
        }),
    },
    {
      title: "固定列（横向滚动）",
      description: "首列与操作列固定：sticky + 分隔线；偏移按表头实际宽度逐列累加，支持多个左 / 右固定列。",
      code: `<Table
  :columns="[
    { key: 'title', title: '画作', fixed: 'left' },
    …中间列…
    { key: 'action', title: '操作', fixed: 'right' },
  ]"
  :data="data"
/>`,
      render: () =>
        h(Table, {
          columns: [
            { key: "title", title: "画作", fixed: "left" as const },
            { key: "author", title: "作者" },
            { key: "dynasty", title: "朝代" },
            { key: "medium", title: "材质" },
            { key: "size", title: "尺寸" },
            { key: "museum", title: "馆藏" },
            { key: "year", title: "年份", align: "right" as const },
            { key: "action", title: "操作", fixed: "right" as const },
          ] as TableColumn[],
          data: tableRows.map((r) => ({
            ...r,
            dynasty: "北宋",
            medium: "绢本设色",
            size: "纵 193cm",
            museum: "台北故宫博物院",
            action: "查看",
          })),
        }),
      block: true,
    },
    {
      title: "虚拟滚动（120 行）",
      description: "行数 > 100 时启用：滚动容器限高 480px，行高恒定，只渲染可视区附近行。",
      code: `<Table :columns="columns" :data="Array.from({ length: 120 }, (_, i) => ({
  key: \`r\${i}\`, title: \`画卷 \${i + 1}\`, author: '佚名', year: 900 + i,
}))" />`,
      render: () =>
        h(Table, {
          columns: [
            { key: "title", title: "画卷" },
            { key: "author", title: "作者" },
            { key: "year", title: "年份", align: "right" as const },
          ] as TableColumn[],
          data: Array.from({ length: 120 }, (_, i) => ({
            key: `r${i}`,
            title: `画卷 ${i + 1}`,
            author: "佚名",
            year: 900 + i,
          })),
        }),
    },
    {
      title: "加载与空态",
      description: "loading 显示骨架屏；空数据保留表头并显示 emptyText。",
      code: `<Table :columns="columns" :data="[]" empty-text="暂无画作" />
<Table :columns="columns" :data="data" loading />`,
      render: () => {
        const cols = [
          { key: "title", title: "画作" },
          { key: "author", title: "作者" },
          { key: "year", title: "年份", align: "right" as const },
        ] as TableColumn[];
        return h("div", { style: "display: grid; gap: var(--space-lg)" }, [
          h(Table, { columns: cols, data: [], emptyText: "暂无画作" }),
          h(Table, { columns: cols, data: tableRows, loading: true }),
        ]);
      },
    },
    {
      title: "排序 + 树数据 + 行选择",
      description: "列设置（显示/顺序）通过 settingsKey 持久化，变更时 @settingsChange 回调提示。",
      code: `<Table
  :columns="[…]"
  :data="[{ …, children: [{ … }] }, …]"
  selectable
  :default-selected-keys="['r1a']"
  settings-key="doc-table"
  @settings-change="(note) => console.log(note)"
/>`,
      render: () =>
        h(
          "div",
          { style: "width: 100%" },
          h(Table, {
            columns: [
              { key: "title", title: "画作" },
              { key: "author", title: "作者" },
              { key: "year", title: "年份", align: "right" as const, sorter: yearSorter },
            ] as TableColumn[],
            data: [
              {
                key: "r1",
                title: "溪山行旅",
                author: "范宽",
                year: 1000,
                children: [{ key: "r1a", title: "仿本 A", author: "佚名", year: 1500 }],
              },
              { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
              { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
            ],
            selectable: true,
            defaultSelectedKeys: ["r1a"],
            settingsKey: "doc-table",
            size: "md" as const,
          })
        ),
      block: true,
    },
  ],
  api: [
    {
      section: "TableProps",
      rows: [
        { name: "columns", type: "TableColumn[]", required: true, description: "列定义" },
        { name: "data", type: "TableRowData[]", required: true, description: "行数据" },
        { name: "rowKey", type: "(row) => string", default: "row.key", description: "行键" },
        { name: "selectable", type: "boolean", default: "false", description: "行可选（首列勾选框，全选半选联动）" },
        { name: "v-model:selectedKeys", type: "string[]", description: "选中行 keys（受控）" },
        { name: "defaultSelectedKeys", type: "string[]", description: "非受控初始选中 keys" },
        { name: "@selectedKeysChange", type: "(keys: string[]) => void", description: "选中变化回调" },
        { name: "size", type: '"lg" | "md"', default: '"lg"', description: "行高 64 / 48" },
        { name: "loading", type: "boolean", default: "false", description: "加载态" },
        { name: "emptyText", type: "string", default: "'暂无数据'", description: "空态文案（空态保留表头，Vue 版为 string）" },
        { name: "settingsKey", type: "string", description: "列设置持久化（显示 / 顺序），存 localStorage" },
        { name: "@settingsChange", type: "(note: string) => void", description: "列设置变更提示文案回调" },
      ],
    },
    {
      section: "TableColumn",
      rows: [
        { name: "key", type: "string", required: true, description: "列字段" },
        { name: "title", type: "string", required: true, description: "表头文字" },
        { name: "align", type: '"left" | "right"', description: "数字列右对齐等宽" },
        { name: "width", type: "number", description: "建议列宽（px）" },
        { name: "fixed", type: '"left" | "right"', description: "固定列：sticky + 渐隐遮罩" },
        { name: "sorter", type: "(a, b) => number", description: "可排序：点击表头切换升 / 降 / 不排（aria-sort 三态）" },
      ],
    },
    {
      section: "TableRowData",
      rows: [
        { name: "key", type: "string", required: true, description: "行键" },
        { name: "children", type: "TableRowData[]", description: "树数据子行：缩进 24/层 + aria-expanded" },
        { name: "[field: string]", type: "unknown", description: "列数据字段" },
      ],
    },
  ],
};

export const complexDocs: Record<string, DocEntry> = {
  calendar,
  "date-picker": datePicker,
  "range-picker": rangePicker,
  tree,
  "tree-select": treeSelect,
  cascader,
  transfer,
  table,
};
