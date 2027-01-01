<script module lang="ts">
  import type { Snippet } from "svelte";

  export interface FormGroupProps extends Record<string, unknown> {
    title?: string | Snippet;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  /** Form 分组：分组间距 32（大于字段间距 20） */
  import { cx } from "../../utils";

  let { title, class: className, children }: FormGroupProps = $props();
</script>

<section class={cx("ax-form__group", className)}>
  {#if title !== undefined}
    <p class="ax-form__group-title">
      {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
    </p>
  {/if}
  {@render children?.()}
</section>
