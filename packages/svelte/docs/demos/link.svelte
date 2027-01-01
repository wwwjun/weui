<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Link } from "../../src/index";

  const code1 = `<span>正文里的<Link href="#/components/link">使用指南</Link>，以及</span>\n<Link href="#/components/link" standalone>独立链接（1px 底线 + 行尾箭头）</Link>\n<Link href="https://example.com" external>外部链接</Link>`;
</script>

<Demo title="两种形态" {code1}>
  <span>正文里的<Link href="#/components/link">使用指南</Link>，以及</span>
  <Link href="#/components/link" standalone>独立链接</Link>
  <Link href="https://example.com" external>外部链接</Link>
</Demo>
