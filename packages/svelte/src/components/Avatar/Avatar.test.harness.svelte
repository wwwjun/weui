<script lang="ts">
  /** 测试夹具：Avatar / AvatarGroup */
  import Avatar from "./Avatar.svelte";
  import AvatarGroup from "./AvatarGroup.svelte";
  import type { AvatarSize, AvatarStatus } from "./Avatar.svelte";

  interface Props {
    mode: "avatar" | "group";
    text?: string;
    size?: AvatarSize;
    src?: string;
    alt?: string;
    status?: AvatarStatus;
    /** group 模式：头像文字列表 */
    texts?: string[];
    /** group 模式：每个头像的 size（undefined 表示不传，观察注入） */
    sizes?: (AvatarSize | undefined)[];
    max?: number;
    groupSize?: AvatarSize;
  }

  let { mode, text = "", size, src, alt, status, texts = [], sizes = [], max, groupSize }: Props = $props();

  const groupArgs = $derived({
    ...(max !== undefined ? { max } : {}),
    ...(groupSize !== undefined ? { size: groupSize } : {}),
  });
</script>

{#if mode === "avatar"}
  <Avatar {...(size !== undefined ? { size } : {})} {...(src !== undefined ? { src } : {})} {...(alt !== undefined ? { alt } : {})} {...(status !== undefined ? { status } : {})}>
    {text}
  </Avatar>
{:else}
  <AvatarGroup {...groupArgs}>
    {#each texts as t, i}
      <Avatar {...(sizes[i] !== undefined ? { size: sizes[i] } : {})}>{t}</Avatar>
    {/each}
  </AvatarGroup>
{/if}
