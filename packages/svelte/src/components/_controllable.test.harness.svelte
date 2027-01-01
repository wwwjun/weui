<script lang="ts">
  /** 测试夹具：受控 / 非受控计数器 */
  import { useControllableState } from "./_controllable.svelte";

  interface Props {
    value?: number;
    onchange?: (next: number, prev: number) => void;
  }

  let { value, onchange }: Props = $props();

  const s = useControllableState<number>({
    get value() {
      return value;
    },
    defaultValue: 0,
    // 箭头函数包裹：每次调用读取最新 prop，避免捕获初始值
    onChange: (next, prev) => onchange?.(next, prev),
  });

  function increment() {
    s.set((v) => v + 1);
  }

  function setSame() {
    s.set(s.value);
  }
</script>

<button onclick={increment}>计数 {s.value}</button>
<button onclick={setSame}>不变</button>
