<script lang="ts">
  /** 测试夹具：Kbd */
  import Kbd from "./Kbd.svelte";

  interface Props {
    text?: string;
  }

  let { text = "" }: Props = $props();
</script>

<p>
  按 <Kbd>{text}</Kbd> 复制
</p>
