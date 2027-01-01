<script lang="ts">
  /** 测试夹具：Modal / Drawer（模拟「打开」按钮 + open 状态，验证焦点回归） */
  import Modal from "./Modal.svelte";
  import Drawer from "../Drawer/Drawer.svelte";

  interface Props {
    mode: "modal" | "drawer";
    confirm?: boolean;
    danger?: boolean;
    onOk?: () => void;
    onCancel?: () => void;
    onClose?: () => void;
    /** 非确认形态的 footer 按钮 */
    footerLabel?: string;
  }

  let { mode, confirm, danger, onOk, onCancel, onClose, footerLabel }: Props = $props();

  let open = $state(false);

  const modalArgs = $derived({
    open,
    title: "移出画匣",
    ...(confirm !== undefined ? { confirm } : {}),
    ...(danger !== undefined ? { danger } : {}),
    ...(onOk !== undefined ? { onOk } : {}),
    ...(onCancel !== undefined
      ? {
          onCancel: () => {
            onCancel?.();
            open = false;
          },
        }
      : {}),
  });
  const drawerArgs = $derived({
    open,
    title: "装裱记录",
    onClose: () => {
      onClose?.();
      open = false;
    },
  });
</script>

<button type="button" onclick={() => (open = true)}>打开</button>

{#if mode === "modal"}
  {#if footerLabel}
    <Modal {...modalArgs}>
      确认移出后再装回需要重新命名。
      {#snippet footer()}<button type="button">{footerLabel}</button>{/snippet}
    </Modal>
  {:else}
    <Modal {...modalArgs}>确认移出后再装回需要重新命名。</Modal>
  {/if}
{:else if footerLabel}
  <Drawer {...drawerArgs}>
    内容
    {#snippet footer()}<button type="button">{footerLabel}</button>{/snippet}
  </Drawer>
{:else}
  <Drawer {...drawerArgs}>内容</Drawer>
{/if}
