import type { DocEntry } from "../types";
import TabsDemos from "../demos/tabs.svelte";
import BreadcrumbDemos from "../demos/breadcrumb.svelte";
import PaginationDemos from "../demos/pagination.svelte";
import MenuDemos from "../demos/menu.svelte";
import AnchorDemos from "../demos/anchor.svelte";

export const navigationDocs: Record<string, DocEntry> = {
  tabs: {
    id: "tabs",
    title: "Tabs",
    subtitle: "标签页",
    description: "roving tabindex 左右键漫游跳过禁用项；底线 scaleX 220ms；面板以 id 关联 + hidden 切换。",
    demos: TabsDemos,
    api: [
      {
        section: "TabsProps",
        rows: [
          { name: "items", type: "TabItem[]", required: true, description: "页签数据" },
          { name: "activeKey", type: "string", description: "受控当前页签 key" },
          { name: "defaultActiveKey", type: "string", description: "默认页签（非受控）" },
          { name: "onChange", type: "(key: string) => void", description: "页签切换回调" },
        ],
      },
      {
        section: "TabItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键" },
          { name: "label", type: "string | Snippet", required: true, description: "页签文字" },
          { name: "disabled", type: "boolean", description: "禁用项，键盘漫游跳过" },
          { name: "content", type: "string | Snippet", description: "页签对应面板；不传则只渲染页签条" },
        ],
      },
    ],
  },
  breadcrumb: {
    id: "breadcrumb",
    title: "Breadcrumb",
    subtitle: "面包屑",
    description: "超过折叠阈值（默认 4 级）时中间层级折叠为「…」展开按钮；当前页 aria-current=page 且不可点。",
    demos: BreadcrumbDemos,
    api: [
      {
        section: "BreadcrumbProps",
        rows: [
          { name: "items", type: "BreadcrumbItem[]", required: true, description: "层级数据，最后一项为当前页" },
          { name: "collapseAfter", type: "number", default: "4", description: "折叠阈值：超过该级数用「…」折叠中间层级" },
          { name: "expandLabel", type: "string", description: "「…」按钮的可访问名称" },
        ],
      },
      {
        section: "BreadcrumbItem",
        rows: [
          { name: "title", type: "string | Snippet", required: true, description: "层级文字" },
          { name: "href", type: "string", description: "传 href 渲染为链接" },
          { name: "onClick", type: "(event) => void", description: "点击回调（渲染为按钮）" },
        ],
      },
    ],
  },
  pagination: {
    id: "pagination",
    title: "Pagination",
    subtitle: "分页",
    description:
      "总数 / 页码 / 每页条数 / 跳转四段式，16px 竖线分隔；>7 页折叠为 首末 + 当前 ±2；省略号可点（前后快翻 5 页，hover 显示 « / »）。",
    demos: PaginationDemos,
    api: [
      {
        section: "PaginationProps",
        rows: [
          { name: "total", type: "number", required: true, description: "总条数" },
          { name: "current / defaultCurrent", type: "number", description: "受控 / 非受控当前页（从 1 起）" },
          { name: "pageSize / defaultPageSize", type: "number", description: "受控 / 非受控每页条数" },
          { name: "pageSizeOptions", type: "number[]", description: "每页条数选项" },
          { name: "onChange", type: "(page, pageSize) => void", description: "页码或每页条数变化时回调；每页条数变化回第 1 页" },
          { name: "foldAfter", type: "number", default: "7", description: "页码折叠阈值：>7 页折叠为 首末 + 当前 ±2" },
          { name: "showJump", type: "boolean", default: "true", description: "是否显示跳转输入（48px 等宽，回车跳页）" },
          { name: "jumpLabel", type: "string", description: "跳转输入的可访问名称" },
          { name: "showTotal", type: "(total, range) => string", description: "自定义总数文案；range 为当前页条目区间 [起, 止]" },
          { name: "hideOnSinglePage", type: "boolean", default: "false", description: "只有一页时隐藏整个分页" },
          { name: "ellipsisStep", type: "number", default: "5", description: "点击省略号向前 / 向后翻的页数；0 表示省略号不可点" },
        ],
      },
    ],
  },
  menu: {
    id: "menu",
    title: "Menu",
    subtitle: "菜单",
    description: "就地渲染的导航菜单：vertical 弹出子级、horizontal 顶栏下弹、inline 侧边行内展开；支持分组、分隔线、图标与 danger 项；选中项以 2px action 线 + surface-muted 底标识。",
    demos: MenuDemos,
    api: [
      {
        section: "MenuProps",
        rows: [
          { name: "items", type: "MenuEntry[]", required: true, description: "菜单数据（项 / 分组 / 分隔线）" },
          { name: "mode", type: '"vertical" | "horizontal" | "inline"', default: '"vertical"', description: "vertical 弹出子级 / horizontal 顶栏下弹 / inline 行内展开" },
          { name: "selectedKey / defaultSelectedKey", type: "string", description: "受控 / 非受控选中项" },
          { name: "onSelectedChange", type: "(key: string) => void", description: "选中项变化回调" },
          { name: "onSelect", type: "(key: string) => void", description: "选中某项时回调（叶子项）" },
          { name: "compact", type: "boolean", default: "false", description: "紧凑模式：项高 32（默认 40）" },
        ],
      },
      {
        section: "MenuItemType / MenuGroup / MenuDivider",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一键（divider 可省略）" },
          { name: "label", type: "string | Snippet", required: true, description: "菜单项文字 / 分组标题" },
          { name: "icon", type: "Snippet", description: "前置 16px 线描图标" },
          { name: "danger", type: "boolean", description: "危险项" },
          { name: "disabled", type: "boolean", description: "禁用项" },
          { name: "children（MenuItemType）", type: "MenuItemType[]", description: "子级菜单：vertical/horizontal 弹出、inline 行内展开（弹出 ≤1 层，更深层级行内展开）" },
          { name: "type: \"group\"（MenuGroup）", type: '"group"', description: "分组：muted 组标题 + children" },
          { name: "type: \"divider\"（MenuDivider）", type: '"divider"', description: "分隔线" },
        ],
      },
    ],
  },
  anchor: {
    id: "anchor",
    title: "Anchor",
    subtitle: "锚点",
    description: "侧边目录两级结构；滚动联动高亮取偏移线以上最后区块；点击平滑滚动（尊重 reduced-motion）。",
    demos: AnchorDemos,
    api: [
      {
        section: "AnchorProps",
        rows: [
          { name: "items", type: "AnchorItem[]", required: true, description: "目录数据（两级）" },
          { name: "ariaLabel", type: "string", description: "无障碍名称" },
          { name: "onChange", type: "(key: string) => void", description: "联动高亮变化时回调（滚动监听与点击都会触发）" },
        ],
      },
      {
        section: "AnchorItem",
        rows: [
          { name: "key", type: "string", required: true, description: "唯一标识，同时作为联动高亮的回调值" },
          { name: "title", type: "string", required: true, description: "条目文字" },
          { name: "href", type: "string", required: true, description: "目标区块选择器或「#id」；元素需存在于文档中" },
          { name: "children", type: "AnchorItem[]", description: "二级条目（层级 ≤ 2）" },
        ],
      },
    ],
  },
};
