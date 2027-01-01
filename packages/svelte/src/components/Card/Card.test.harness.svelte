<script lang="ts">
  /** 测试夹具：Card */
  import Card from "./Card.svelte";
  import type { CardPad, CardActionsLayout } from "./Card.svelte";

  interface Props {
    title?: string;
    extra?: string;
    coverAlt?: string;
    pad?: CardPad;
    /** 操作行按钮文字（最多 4 个，Card 截取前 3） */
    actionLabels?: string[];
    actionsLayout?: CardActionsLayout;
    onclick?: (event: MouseEvent) => void;
    text?: string;
  }

  let { title, extra, coverAlt, pad, actionLabels = [], actionsLayout, onclick, text = "正文" }: Props = $props();
</script>

{#snippet titleSnippet()}
  {title}
{/snippet}
{#snippet extraSnippet()}
  <a href="#extra">{extra}</a>
{/snippet}
{#snippet coverSnippet()}
  <img src="/cover.png" alt={coverAlt} />
{/snippet}
{#snippet a1()}<button type="button">{actionLabels[0]}</button>{/snippet}
{#snippet a2()}<button type="button">{actionLabels[1]}</button>{/snippet}
{#snippet a3()}<button type="button">{actionLabels[2]}</button>{/snippet}
{#snippet a4()}<button type="button">{actionLabels[3]}</button>{/snippet}

<Card
  {...(pad !== undefined ? { pad } : {})}
  {...(actionsLayout !== undefined ? { actionsLayout } : {})}
  {...(onclick !== undefined ? { onclick } : {})}
  {...(title !== undefined ? { title: titleSnippet } : {})}
  {...(extra !== undefined ? { extra: extraSnippet } : {})}
  {...(coverAlt !== undefined ? { cover: coverSnippet } : {})}
  {...(actionLabels.length > 0
    ? {
        actions: [
          ...(actionLabels.length > 0 ? [a1] : []),
          ...(actionLabels.length > 1 ? [a2] : []),
          ...(actionLabels.length > 2 ? [a3] : []),
          ...(actionLabels.length > 3 ? [a4] : []),
        ],
      }
    : {})}
>
  {text}
</Card>
