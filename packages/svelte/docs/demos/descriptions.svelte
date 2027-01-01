<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Descriptions } from "../../src/index";

  const code1 = `<Descriptions title="画作档案" colon items={[\n  { key: "author", label: "作者", value: "范宽" },\n  { key: "dynasty", label: "朝代", value: "北宋" },\n  { key: "medium", label: "材质", value: "绢本水墨" },\n  { key: "size", label: "尺寸", value: "156 × 102.3 cm" },\n]} />`;
  const code2 = `<Descriptions bordered title="溪山行旅" extra="馆藏" items={[\n  { key: "author", label: "作者", value: "范宽" },\n  { key: "dynasty", label: "朝代", value: "北宋" },\n  { key: "medium", label: "材质", value: "绢本水墨", span: 2 },\n  { key: "seal", label: "印记", value: "「御书之宝」", span: 2 },\n]} />`;
  const code3 = `<Descriptions bordered layout="vertical" size="sm" title="雪景寒林" items={[\n  { key: "author", label: "作者", value: "范宽" },\n  { key: "dynasty", label: "朝代", value: "北宋" },\n  { key: "medium", label: "材质", value: "绢本，设色" },\n]} />`;
</script>

<Demo title="基本用法" description="column 默认 3，键值同行排布；colon 控制全角冒号。" {code1} block>
  <div style="width: 100%; max-width: 640px">
    <Descriptions
      title="画作档案"
      colon
      items={[
        { key: "author", label: "作者", value: "范宽" },
        { key: "dynasty", label: "朝代", value: "北宋" },
        { key: "medium", label: "材质", value: "绢本水墨" },
        { key: "size", label: "尺寸", value: "156 × 102.3 cm" },
      ]}
    />
  </div>
</Demo>

<Demo title="带边框与跨列" description="bordered 为 1px 表格线 + 键列底色（不显示冒号）；item span 跨列，放不下当前行时换行起排。" {code2} block>
  <div style="width: 100%; max-width: 640px">
    <Descriptions
      bordered
      title="溪山行旅"
      extra="馆藏"
      items={[
        { key: "author", label: "作者", value: "范宽" },
        { key: "dynasty", label: "朝代", value: "北宋" },
        { key: "medium", label: "材质", value: "绢本水墨", span: 2 },
        { key: "seal", label: "印记", value: "「御书之宝」", span: 2 },
      ]}
    />
  </div>
</Demo>

<Demo title="垂直布局与紧凑密度" description='layout="vertical" 键上值下；size="sm" 收窄 bordered 单元格内距。' {code3} block>
  <div style="width: 100%; max-width: 640px">
    <Descriptions
      bordered
      layout="vertical"
      size="sm"
      title="雪景寒林"
      items={[
        { key: "author", label: "作者", value: "范宽" },
        { key: "dynasty", label: "朝代", value: "北宋" },
        { key: "medium", label: "材质", value: "绢本，设色" },
      ]}
    />
  </div>
</Demo>
