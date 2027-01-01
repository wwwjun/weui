<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Image } from "../../src/index";

  const COVER =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#43554A"/><text x="320" y="196" fill="#FBF8F0" font-family="serif" font-size="64" text-anchor="middle">AxImage</text></svg>`,
    );

  const code1 = `<Image src={cover} alt="青瓷碗示例图" />\n<Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />`;
</script>

<Demo title="加载与失败" description="alt 必填；preview 可关闭。" {code1}>
  <div style="width: 240px">
    <Image src={COVER} alt="青瓷碗示例图" />
  </div>
  <div style="width: 240px">
    <Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />
  </div>
</Demo>
