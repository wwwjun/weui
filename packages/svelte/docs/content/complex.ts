import type { DocEntry } from "../types";
import CalendarDemos from "../demos/calendar.svelte";
import DatePickerDemos from "../demos/date-picker.svelte";
import RangePickerDemos from "../demos/range-picker.svelte";
import TreeDemos from "../demos/tree.svelte";
import TreeSelectDemos from "../demos/tree-select.svelte";
import CascaderDemos from "../demos/cascader.svelte";
import TransferDemos from "../demos/transfer.svelte";
import TableDemos from "../demos/table.svelte";

export const complexDocs: Record<string, DocEntry> = {
  calendar: {
    id: "calendar",
    title: "Calendar",
    subtitle: "日历",
    description: "月视图 7 列：今天描边、选中 action 填充、事件点 4px；完整键盘交互（←→↑↓ / Home/End / PageUp·Down）。",
    demos: CalendarDemos,
    api: [
      {
        section: "CalendarProps",
        rows: [
          { name: "value / defaultValue", type: "string", description: "选中的日期（yyyy-mm-dd，本地时区）" },
          { name: "onChange", type: "(date: string) => void", description: "选中变化回调" },
          { name: "events", type: "string[]", description: "事件点：这些日期在数字下显示 4px 圆点" },
          { name: "disabledDate", type: "(date: Date) => boolean", description: "返回 true 的日期禁用（可读、不可选）" },
          { name: "onDayHover", type: "(date: string | null) => void", description: "悬停日期回调（范围选择预览用）；移出网格回调 null" },
        ],
      },
    ],
  },
  "date-picker": {
    id: "date-picker",
    title: "DatePicker",
    subtitle: "日期选择",
    description: "手输 + Floating 月历面板（复用 Calendar）：Enter / Esc、aria-expanded / aria-haspopup；日历后缀图标，allowClear 悬停清空，disabledDate 禁用日期，events 事件标注。",
    demos: DatePickerDemos,
    api: [
      {
        section: "DatePickerProps",
        rows: [
          { name: "value / defaultValue", type: "string", description: "选中的日期（yyyy-mm-dd）" },
          { name: "onChange", type: "(date: string) => void", description: "选中变化回调；allowClear 清空时回调空串" },
          { name: "events", type: "string[]", description: "透传给面板 Calendar 的事件标注日期" },
          { name: "disabledDate", type: "(date: Date) => boolean", description: "透传给面板 Calendar，返回 true 的日期不可选" },
          { name: "allowClear", type: "boolean", default: "false", description: "有值时悬停显示清空按钮" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "placeholder", type: "string", default: '"yyyy-mm-dd"', description: "占位文字" },
        ],
      },
    ],
  },
  "range-picker": {
    id: "range-picker",
    title: "RangePicker",
    subtitle: "日期范围选择",
    description: "单输入框显示 start ~ end，双面板月历联动翻月：第一次选起点、第二次选任意日期即成区间（早于起点时自动交换）；选终点期间悬停预览区间；输入框可手输两个日期 Enter 确认，allowClear 清空。",
    demos: RangePickerDemos,
    api: [
      {
        section: "DateRangePickerProps",
        rows: [
          { name: "value / defaultValue", type: "[string, string]", description: "选中的区间 [start, end]（yyyy-mm-dd）" },
          { name: "onChange", type: "(range: [string, string] | null) => void", description: "区间确认回调；allowClear 清空时回调 null" },
          { name: "disabledDate", type: "(date: Date) => boolean", description: "返回 true 的日期禁用" },
          { name: "allowClear", type: "boolean", default: "false", description: "有值时悬停显示清空按钮" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "placeholder", type: "[string, string] | string", default: '"开始日期 ~ 结束日期"', description: "占位文字；数组以分隔符拼接" },
          { name: "separator", type: "string", default: '"~"', description: "起止分隔符" },
          { name: "onDayHover", type: "(date: string | null) => void", description: "选终点期间悬停预览回调" },
        ],
      },
    ],
  },
  tree: {
    id: "tree",
    title: "Tree",
    subtitle: "树形控件",
    description: "扁平渲染 + aria-level：展开箭头为可访问按钮；checkable 父子联动 + 半选 mixed；完整键盘导航。",
    demos: TreeDemos,
    api: [
      {
        section: "TreeProps",
        rows: [
          { name: "data", type: "TreeNode[]", required: true, description: "树数据" },
          { name: "selectedKey / defaultSelectedKey", type: "string", description: "选中节点 key（单选）" },
          { name: "onSelect", type: "(key: string) => void", description: "选中回调" },
          { name: "checkable", type: "boolean", default: "false", description: "勾选：父子联动，父级半选" },
          { name: "checkedKeys / defaultCheckedKeys", type: "string[]", description: "勾选 keys（受控 / 非受控）" },
          { name: "onCheck", type: "(keys: string[]) => void", description: "勾选变化回调" },
          { name: "expandedKeys / defaultExpandedKeys", type: "string[]", description: "展开 keys（受控 / 非受控）" },
          { name: "onExpand", type: "(keys: string[]) => void", description: "展开变化回调" },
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
  },
  "tree-select": {
    id: "tree-select",
    title: "TreeSelect",
    subtitle: "树选择",
    description: "下划线触发器 + 树面板（复用 Tree）；触发器回显祖先路径弱化。",
    demos: TreeSelectDemos,
    api: [
      {
        section: "TreeSelectProps",
        rows: [
          { name: "data", type: "TreeNode[]", required: true, description: "树数据（与 Tree 同构）" },
          { name: "value / defaultValue", type: "string", description: "选中节点 key" },
          { name: "onChange", type: "(key: string) => void", description: "选中变化回调" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "placeholder", type: "string", description: "占位文字" },
        ],
      },
    ],
  },
  cascader: {
    id: "cascader",
    title: "Cascader",
    subtitle: "级联选择",
    description: "分列面板：activeKey 驱动列展开、已选路径可视化、左右键切列。",
    demos: CascaderDemos,
    api: [
      {
        section: "CascaderProps",
        rows: [
          { name: "options", type: "CascaderOption[]", required: true, description: "级联数据" },
          { name: "value / defaultValue", type: "string", description: "已选叶子 key" },
          { name: "onChange", type: "(key, path: string[]) => void", description: "选中回调；path 为祖先 key 路径" },
          { name: "disabled", type: "boolean", description: "禁用" },
          { name: "placeholder", type: "string", description: "占位文字" },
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
  },
  transfer: {
    id: "transfer",
    title: "Transfer",
    subtitle: "穿梭框",
    description: "双栏 listbox：勾选 → 移动按钮边界禁用；表头 12px 计数 aria-live；禁用项不可移；窄屏上下布局。",
    demos: TransferDemos,
    api: [
      {
        section: "TransferProps",
        rows: [
          { name: "data", type: "TransferItem[]", required: true, description: "全量数据" },
          { name: "targetKeys / defaultTargetKeys", type: "string[]", description: "已选（右栏）keys，受控 / 非受控" },
          { name: "onChange", type: "(targetKeys, direction, movedKeys) => void", description: "移动回调" },
          { name: "titles", type: "[string, string]", default: '["未选", "已选"]', description: "栏标题" },
          { name: "disabled", type: "boolean", description: "禁用" },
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
  },
  table: {
    id: "table",
    title: "Table",
    subtitle: "表格",
    description: "表头 12px 大写 sticky；行高 64/48；排序 aria-sort 三态；行选择全选半选；树数据缩进；>100 行虚拟滚动；列设置持久化 localStorage。",
    demos: TableDemos,
    api: [
      {
        section: "TableProps",
        rows: [
          { name: "columns", type: "TableColumn[]", required: true, description: "列定义" },
          { name: "data", type: "TableRowData[]", required: true, description: "行数据" },
          { name: "rowKey", type: "(row) => string", default: "row.key", description: "行键" },
          { name: "selectable", type: "boolean", default: "false", description: "行可选（首列勾选框，全选半选联动）" },
          { name: "selectedKeys / defaultSelectedKeys", type: "string[]", description: "选中行 keys（受控 / 非受控）" },
          { name: "onSelectedKeysChange", type: "(keys: string[]) => void", description: "选中变化回调" },
          { name: "size", type: '"lg" | "md"', default: '"lg"', description: "行高 64 / 48" },
          { name: "loading", type: "boolean", description: "加载态" },
          { name: "emptyText", type: "string | Snippet", description: "空态文案（空态保留表头）" },
          { name: "settingsKey", type: "string", description: "列设置持久化（显示 / 顺序），存 localStorage" },
          { name: "onSettingsChange", type: "(note: string) => void", description: "列设置变更提示文案回调" },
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
  },
};
