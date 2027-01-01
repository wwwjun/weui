<script lang="ts">
  /** 测试夹具：常开模态层（滚动锁 + 焦点锁 + Esc） */
  import Portal from "./Portal.svelte";
  import { useModalLayer } from "./_modal.svelte";
  import type { CloseReason } from "./_overlay";

  interface Props {
    onclose?: (reason: CloseReason) => void;
  }

  let { onclose }: Props = $props();

  let panel = $state<HTMLElement>();
  const layer = useModalLayer(
    () => true,
    () => panel ?? null,
    { onClose: (r) => onclose?.(r) },
  );
</script>

<Portal>
  <div
    bind:this={panel}
    role="dialog"
    aria-modal="true"
    aria-label="对话框"
    onkeydown={layer.keydown}
    tabindex="-1"
  >
    <button>取消</button>
    <input aria-label="名称" />
  </div>
</Portal>
