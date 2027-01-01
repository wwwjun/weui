<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Popover, Button } from "../../src/index";

  const code1 = `<Popover title="装裱说明" content="以宋锦包边，四角加护。">\n  {#snippet trigger(args)}\n    <Button variant="ghost" aria-expanded={args.open} aria-haspopup={args.haspopup} aria-controls={args.controls} onclick={args.toggle}>说明</Button>\n  {/snippet}\n</Popover>`;
</script>

<Demo title="基本用法" {code1}>
  <Popover title="装裱说明" content="以宋锦包边，四角加护。">
    {#snippet trigger(args)}
      <Button variant="ghost" aria-expanded={args.open} aria-haspopup={args.haspopup} aria-controls={args.controls} onclick={args.toggle}>说明</Button>
    {/snippet}
  </Popover>
</Demo>
