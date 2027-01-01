<script lang="ts">
  /** 测试夹具：触发器 + 外部按钮 + Floating 面板 */
  import Floating, { type FloatingLayer } from "./Floating.svelte";
  import type { CloseReason } from "./_overlay";

  interface Props {
    closeOnOutside?: boolean;
    initialFocus?: "first" | "panel" | "none";
    layer?: FloatingLayer;
  }

  let { closeOnOutside = true, initialFocus = "none", layer = "dropdown" }: Props = $props();

  let open = $state(false);
  let reason = $state<CloseReason | null>(null);
  let anchor = $state<HTMLButtonElement>();
  const id = "panel";
</script>

<button
  bind:this={anchor}
  aria-expanded={open}
  aria-controls={open ? id : undefined}
  onclick={() => (open = !open)}
>
  触发器
</button>
<button>外部按钮</button>
<output data-testid="reason">{reason}</output>
<Floating
  {id}
  {open}
  anchor={anchor}
  onClose={(r) => {
    reason = r;
    open = false;
  }}
  role="listbox"
  {layer}
  {closeOnOutside}
  {initialFocus}
>
  <button>选项一</button>
</Floating>
