<script lang="ts">
  /** 测试夹具：Typography 各组件 */
  import Title from "./Title.svelte";
  import Text from "./Text.svelte";
  import Paragraph from "./Paragraph.svelte";
  import Code from "./Code.svelte";
  import Mark from "./Mark.svelte";
  import type { TitleLevel } from "./Title.svelte";
  import type { TextSize, TextType, Copyable } from "./Text.svelte";

  interface Props {
    mode: "title" | "text" | "paragraph" | "code" | "mark";
    text?: string;
    level?: TitleLevel;
    ellipsis?: boolean;
    size?: TextSize;
    type?: TextType;
    strong?: boolean;
    underline?: boolean;
    del?: boolean;
    markFlag?: boolean;
    codeFlag?: boolean;
    copyable?: boolean | Copyable;
    copyText?: string;
  }

  let {
    mode,
    text = "",
    level,
    ellipsis,
    size,
    type,
    strong,
    underline,
    del,
    markFlag,
    codeFlag,
    copyable,
    copyText,
  }: Props = $props();

  const titleArgs = $derived({
    ...(level !== undefined ? { level } : {}),
    ...(ellipsis !== undefined ? { ellipsis } : {}),
  });
  const textArgs = $derived({
    ...(size !== undefined ? { size } : {}),
    ...(type !== undefined ? { type } : {}),
    ...(strong !== undefined ? { strong } : {}),
    ...(underline !== undefined ? { underline } : {}),
    ...(del !== undefined ? { delete: del } : {}),
    ...(markFlag !== undefined ? { mark: markFlag } : {}),
    ...(codeFlag !== undefined ? { code: codeFlag } : {}),
    ...(ellipsis !== undefined ? { ellipsis } : {}),
    ...(copyable !== undefined ? { copyable } : {}),
    ...(copyText !== undefined ? { copyText } : {}),
  });
  const paraArgs = $derived({
    ...(size !== undefined ? { size } : {}),
    ...(ellipsis !== undefined ? { ellipsis } : {}),
    ...(copyable !== undefined ? { copyable } : {}),
    ...(copyText !== undefined ? { copyText } : {}),
  });
</script>

{#if mode === "title"}
  <Title {...titleArgs}>{text}</Title>
{:else if mode === "text"}
  <Text {...textArgs}>{text}</Text>
{:else if mode === "paragraph"}
  <Paragraph {...paraArgs}>{text}</Paragraph>
{:else if mode === "code"}
  <Code>{text}</Code>
{:else}
  <Mark>{text}</Mark>
{/if}
