<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Menu } from "../../src/index";

  const code1 = `<Menu\n  defaultSelectedKey="shan"\n  items={[\n    { type: "group", key: "g1", label: "画类", children: [\n      { key: "shan", label: "山水" },\n      { key: "hua", label: "花鸟" },\n      { key: "album", label: "册页", children: [\n        { key: "album-a", label: "十二开" },\n        { key: "album-b", label: "十六开" },\n      ]},\n    ]},\n    { type: "divider", key: "d1" },\n    { key: "ren", label: "人物" },\n    { key: "logout", label: "退出登录", danger: true },\n  ]}\n/>`;
  const code2 = `<Menu mode="horizontal" defaultSelectedKey="shan" items={[…]} />`;
  const code3 = `<Menu mode="inline" defaultSelectedKey="shan" items={[…]} />`;

  const verticalItems = [
    {
      type: "group" as const,
      key: "g1",
      label: "画类",
      children: [
        { key: "shan", label: "山水" },
        { key: "hua", label: "花鸟" },
        {
          key: "album",
          label: "册页",
          children: [
            { key: "album-a", label: "十二开" },
            { key: "album-b", label: "十六开" },
          ],
        },
      ],
    },
    { type: "divider" as const, key: "d1" },
    { key: "ren", label: "人物" },
    { key: "logout", label: "退出登录", danger: true },
  ];

  const horizontalItems = [
    { key: "shan", label: "山水" },
    { key: "hua", label: "花鸟" },
    {
      key: "album",
      label: "册页",
      children: [
        { key: "album-a", label: "十二开" },
        { key: "album-b", label: "十六开" },
      ],
    },
    { type: "divider" as const, key: "d1" },
    { key: "ren", label: "人物" },
  ];

  const inlineItems = [
    {
      type: "group" as const,
      key: "g1",
      label: "画类",
      children: [
        { key: "shan", label: "山水" },
        { key: "hua", label: "花鸟" },
        {
          key: "album",
          label: "册页",
          children: [
            { key: "album-a", label: "十二开" },
            { key: "album-b", label: "十六开" },
          ],
        },
      ],
    },
    { key: "ren", label: "人物" },
    { key: "settings", label: "装裱设置" },
  ];
</script>

<Demo title="垂直导航（默认）" description="220 宽面板；子级悬停或点击向右弹出，选中子项后子面板收起、父级保持激活态。" {code1}>
  <Menu defaultSelectedKey="shan" items={verticalItems} />
</Demo>

<Demo title="顶部导航" description="horizontal 模式横排，选中项底部 2px action 线；子级向下弹出。" {code2} block>
  <div style="width: 100%">
    <Menu mode="horizontal" defaultSelectedKey="shan" items={horizontalItems} />
  </div>
</Demo>

<Demo title="侧边导航" description="inline 模式占满容器，子级点击行内展开、按层级缩进。" {code3} block>
  <div style="width: 240px">
    <Menu mode="inline" defaultSelectedKey="shan" items={inlineItems} />
  </div>
</Demo>
