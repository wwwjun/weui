/**
 * Field 纯逻辑（框架无关）：由 id 与状态推导控件的 aria-invalid / aria-describedby。
 * id 本身由各框架的 useId / $props.id() 生成，这里只负责「哪些文案节点该挂到 describedby」。
 */

export interface FieldIds {
  helperId: string;
  errorId: string;
  countId: string;
}

export interface FieldA11y extends FieldIds {
  invalid: boolean;
  describedBy: string | undefined;
}

export interface FieldA11yInput {
  helperId: string;
  errorId: string;
  countId: string;
  hasError: boolean;
  hasHelperText: boolean;
  /** 计数是否超限 */
  over: boolean;
  /** 使用方额外传入的 aria-describedby，原样保留 */
  extraDescribedBy?: string;
}

/**
 * 错误优先：有错误时只挂错误文案；无错误且有帮助文案时挂帮助；超限时追加计数；
 * 调用方自带的 describedby 原样保留在末尾。
 */
export function resolveFieldA11y(options: FieldA11yInput): FieldA11y {
  const describedBy = [
    options.hasError && options.errorId,
    !options.hasError && options.hasHelperText && options.helperId,
    options.over && options.countId,
    options.extraDescribedBy,
  ]
    .filter(Boolean)
    .join(" ");
  return {
    helperId: options.helperId,
    errorId: options.errorId,
    countId: options.countId,
    invalid: options.hasError || options.over,
    describedBy: describedBy || undefined,
  };
}
