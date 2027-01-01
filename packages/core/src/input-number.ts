/**
 * InputNumber 纯逻辑（框架无关）：范围夹取 + 精度取整 + 边界判定。
 */

export interface ClampNumberOptions {
  min?: number;
  max?: number;
  /** 小数位数，默认 0 */
  precision?: number;
}

/** 夹取到 [min, max] 并按 precision 取整（边界缺省表示不限） */
export function clampNumber(value: number, options: ClampNumberOptions = {}): number {
  let out = value;
  if (options.min !== undefined) out = Math.max(options.min, out);
  if (options.max !== undefined) out = Math.min(options.max, out);
  return Number(out.toFixed(options.precision ?? 0));
}

/** 当前值是否已到上 / 下边界（不确定的值不算到边界） */
export function numberBounds(
  current: number | undefined,
  min: number | undefined,
  max: number | undefined,
): { atMin: boolean; atMax: boolean } {
  return {
    atMin: current !== undefined && min !== undefined && current <= min,
    atMax: current !== undefined && max !== undefined && current >= max,
  };
}
