<script lang="ts">
  /** 测试夹具：Link */
  import Link from "./Link.svelte";

  interface Props {
    text?: string;
    href?: string;
    standalone?: boolean;
    external?: boolean;
    onclick?: (event: MouseEvent) => void;
  }

  let { text = "链接", href, standalone, external, onclick }: Props = $props();

  const passthrough = $derived({
    ...(href !== undefined ? { href } : {}),
    ...(standalone !== undefined ? { standalone } : {}),
    ...(external !== undefined ? { external } : {}),
    ...(onclick !== undefined ? { onclick } : {}),
  });
</script>

<Link {...passthrough}>{text}</Link>
