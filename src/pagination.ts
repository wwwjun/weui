/**
 * Pagination 纯逻辑（框架无关）：页码折叠、边界夹取、显示区间、省略号快速翻页模型。
 * 三库组件此前各写一份（含重复的 buildPages / 方向推导），现统一到这里。
 */

export type PageToken = number | "ellipsis";

/** 折叠：首尾常显，当前页与左右各两页常显，间隙用「…」 */
export function buildPages(current: number, count: number, foldAfter: number): PageToken[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= foldAfter) return range(1, count);
  const keep = new Set([1, count, current - 2, current - 1, current, current + 1, current + 2]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: PageToken[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push("ellipsis");
    out.push(p);
    prev = p;
  }
  return out;
}

/** 总页数（至少 1 页） */
export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

/** 页码夹取到 [1, count] */
export function clampPage(page: number, count: number): number {
  return Math.min(Math.max(1, page), Math.max(1, count));
}

/** 当前页显示的数据区间（闭区间） */
export function pageRange(total: number, page: number, pageSize: number): [number, number] {
  return [Math.min(total, (page - 1) * pageSize + 1), Math.min(total, page * pageSize)];
}

export interface EllipsisInfo {
  /** 方向：左（向前翻）/ 右（向后翻） */
  side: "left" | "right";
  /** 点击后跳转到的页（不可跳时仍给出夹取后的目标，但 canJump 为 false） */
  target: number;
  /** 相对当前页向后翻的页数 */
  back: number;
  /** 相对当前页向前翻的页数 */
  forward: number;
  /** 是否可以快速翻页（步长 > 0 且未越界） */
  canJump: boolean;
  /** hover 提示；不可跳时为 null */
  title: string | null;
  /** 可访问名称；不可跳时为 null */
  ariaLabel: string | null;
}

/**
 * 省略号渲染模型：方向按间隙中点与当前页比较——间隙页全在当前页之前 → 左，之后 → 右；
 * 步长 <= 0 或目标越界时退化为不可点击的静态省略号。
 */
export function ellipsisInfo(
  tokens: PageToken[],
  index: number,
  page: number,
  count: number,
  step: number,
): EllipsisInfo {
  const prev = tokens[index - 1];
  const next = tokens[index + 1];
  const side: "left" | "right" =
    typeof prev === "number" && typeof next === "number" && (prev + next) / 2 > page ? "right" : "left";
  const target = side === "left" ? Math.max(1, page - step) : Math.min(count, page + step);
  const canJump =
    step > 0 && !((side === "left" && page - step < 1) || (side === "right" && page + step > count));
  const back = page - target;
  const forward = target - page;
  return {
    side,
    target,
    back,
    forward,
    canJump,
    title: canJump ? (side === "left" ? `前 ${back} 页` : `后 ${forward} 页`) : null,
    ariaLabel: canJump ? (side === "left" ? `向前 ${back} 页` : `向后 ${forward} 页`) : null,
  };
}
