/**
 * 受控 / 非受控统一的值（Svelte 5 runes 版，对齐 React 版 useControllableState）：
 * 传了 value 即受控，否则用内部状态。set(next) 在值真正变化时调用 onChange(next, prev)；
 * 受控时内部不存值，由使用方在 onChange 里更新自己的 value。
 */
export interface ControllableOptions<T> {
  /** 外部受控值；undefined 表示非受控。传 getter 以保持响应 */
  get value(): T | undefined;
  defaultValue: T | (() => T);
  onChange?: (next: T, prev: T) => void;
}

export interface ControllableState<T> {
  readonly value: T;
  set(next: T | ((prev: T) => T)): void;
}

export function useControllableState<T>(options: ControllableOptions<T>): ControllableState<T> {
  const initial =
    typeof options.defaultValue === "function" ? (options.defaultValue as () => T)() : options.defaultValue;
  let inner = $state<T>(initial);

  const current = $derived.by(() => {
    const value = options.value;
    return value !== undefined ? value : inner;
  });

  return {
    get value() {
      return current;
    },
    set(next: T | ((prev: T) => T)) {
      const prev = current;
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      if (Object.is(resolved, prev)) return;
      // 先更新内部值：同一帧内连续调用时后续调用读到的是最新值（受控时该赋值无效，current 取 options.value）
      inner = resolved;
      options.onChange?.(resolved, prev);
    },
  };
}
