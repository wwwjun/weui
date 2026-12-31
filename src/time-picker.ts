/**
 * TimePicker 纯逻辑（框架无关）：HH:mm 校验 / 规范化、双列选项生成、值拆分。
 */

export const pad2 = (n: number): string => String(n).padStart(2, "0");

/** 校验并规范化「HH:mm」；非法返回 null */
export function normalizeTime(text: string): string | null {
  const m = /^(\d{1,2}):(\d{1,2})$/.exec(text.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const s = Number(m[2]);
  if (h > 23 || s > 59) return null;
  return `${pad2(h)}:${pad2(s)}`;
}

/** 时 / 分两列选项（分按 minuteStep 取值，默认 1） */
export function buildTimeColumns(minuteStep = 1): { hours: string[]; minutes: string[] } {
  return {
    hours: Array.from({ length: 24 }, (_, i) => pad2(i)),
    minutes: Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad2((i * minuteStep) % 60)),
  };
}

/** 把「HH:mm」拆成时 / 分两部分（缺省补 "00"） */
export function timeParts(value: string): { hour: string; minute: string } {
  const [hour = "00", minute = "00"] = value.split(":");
  return { hour, minute };
}
