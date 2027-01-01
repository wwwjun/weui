<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Tag } from "../../src/index";

  const code1 = `<Tag>山水</Tag>\n<Tag variant="soft">人物</Tag>\n<Tag variant="solid">精选</Tag>\n<Tag closable onclose={() => undefined}>花鸟</Tag>\n<Tag selectable defaultPressed count={12}>水墨</Tag>`;
</script>

<Demo title="变体与交互" description="同屏最多使用两种变体；计数为 0 时整个标签不渲染。注意 Svelte 版关闭回调为小写 onclose。" {code1}>
  <Tag>山水</Tag>
  <Tag variant="soft">人物</Tag>
  <Tag variant="solid">精选</Tag>
  <Tag closable onclose={() => undefined}>花鸟</Tag>
  <Tag selectable defaultPressed count={12}>水墨</Tag>
</Demo>
