<script lang="ts">
  /** 测试夹具：Portal 转发内容 */
  import Portal from "./Portal.svelte";
</script>

<Portal>
  <p data-testid="in-portal">浮层内容</p>
</Portal>
