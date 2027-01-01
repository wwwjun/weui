<script lang="ts">
  /** 测试夹具：Badge */
  import Badge from "./Badge.svelte";

  interface Props {
    count?: number;
    dot?: boolean;
    dotLabel?: string;
    overflow?: number;
    showZero?: boolean;
    /** host 模式带文字宿主；button 模式宿主为按钮；inline 模式无宿主 */
    host?: "text" | "button" | "none";
    text?: string;
  }

  let { count, dot, dotLabel, overflow, showZero, host = "text", text = "图标" }: Props = $props();

  const args = $derived({
    ...(count !== undefined ? { count } : {}),
    ...(dot !== undefined ? { dot } : {}),
    ...(dotLabel !== undefined ? { dotLabel } : {}),
    ...(overflow !== undefined ? { overflow } : {}),
    ...(showZero !== undefined ? { showZero } : {}),
  });
</script>

{#if host === "text"}
  <Badge {...args}>{text}</Badge>
{:else if host === "button"}
  <Badge {...args}>
    <button type="button">{text}</button>
  </Badge>
{:else}
  <Badge {...args} />
{/if}
