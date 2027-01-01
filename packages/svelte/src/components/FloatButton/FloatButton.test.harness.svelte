<script lang="ts">
  /** 测试夹具：FloatButton / FloatButtonGroup（图标 children 经 snippet 传入） */
  import FloatButton from "./FloatButton.svelte";
  import FloatButtonGroup from "./FloatButtonGroup.svelte";
  import Icon from "../Icon/Icon.svelte";

  interface Props {
    ariaLabel?: string;
    onClick?: () => void;
    disabled?: boolean;
    dot?: boolean;
    /** 组模式：渲染两个按钮进 Group */
    group?: boolean;
  }

  let { ariaLabel = "新建画卷", onClick, disabled, dot, group }: Props = $props();

  const args = $derived({
    ...(onClick !== undefined ? { onClick } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(dot !== undefined ? { dot } : {}),
  });
</script>

{#if group}
  <FloatButtonGroup>
    <FloatButton ariaLabel="主操作"><Icon name="plus" /></FloatButton>
    <FloatButton ariaLabel="次操作"><Icon name="edit" /></FloatButton>
  </FloatButtonGroup>
{:else}
  <FloatButton {ariaLabel} {...args}>
    <Icon name={dot ? "edit" : "plus"} />
  </FloatButton>
{/if}
