<script lang="ts">
  /** 测试夹具：嵌套浮层（内层点击不算外层的外部，Esc 只关最内层） */
  import Floating from "./Floating.svelte";

  let outerClose = $state(0);
  let innerClose = $state(0);
  let innerOpen = $state(false);
  let anchor = $state<HTMLButtonElement>();
</script>

<button bind:this={anchor} onclick={() => (innerOpen = !innerOpen)}>外层触发器</button>
<Floating open anchor={anchor} onClose={() => outerClose++} role="dialog" aria-label="外层" initialFocus="first">
  <button onclick={() => (innerOpen = !innerOpen)}>打开内层</button>
  <Floating open={innerOpen} anchor={anchor} onClose={() => innerClose++} role="dialog" aria-label="内层" initialFocus="first">
    <button>内层按钮</button>
  </Floating>
</Floating>

<output data-testid="outer-close">{outerClose}</output>
<output data-testid="inner-close">{innerClose}</output>
