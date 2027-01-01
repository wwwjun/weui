<script lang="ts">
  /** 测试夹具：Result */
  import Result from "./Result.svelte";
  import Button from "../Button/Button.svelte";
  import type { ResultStatus } from "./Result.svelte";

  interface Props {
    status: ResultStatus;
    title?: string;
    description?: string;
    primaryLabel?: string;
    secondaryLabel?: string;
    primaryVariant?: "primary" | "secondary";
    stacked?: boolean;
  }

  let { status, title, description, primaryLabel, secondaryLabel, primaryVariant = "primary", stacked }: Props = $props();

  const args = $derived({
    status,
    ...(title !== undefined ? { title } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(stacked !== undefined ? { stacked } : {}),
  });
</script>

{#if primaryLabel !== undefined && secondaryLabel !== undefined}
  <Result {...args}>
    {#snippet primaryAction()}<Button variant={primaryVariant}>{primaryLabel}</Button>{/snippet}
    {#snippet secondaryAction()}<Button variant="secondary">{secondaryLabel}</Button>{/snippet}
  </Result>
{:else if primaryLabel !== undefined}
  <Result {...args}>
    {#snippet primaryAction()}<Button variant={primaryVariant}>{primaryLabel}</Button>{/snippet}
  </Result>
{:else if secondaryLabel !== undefined}
  <Result {...args}>
    {#snippet secondaryAction()}<Button variant="secondary">{secondaryLabel}</Button>{/snippet}
  </Result>
{:else}
  <Result {...args}></Result>
{/if}
