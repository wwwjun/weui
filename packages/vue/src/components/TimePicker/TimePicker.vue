<script setup lang="ts">
/**
 * TimePicker：手输 + 自绘双列面板（时 / 分，2px 圆角、1px 边）。
 * 选中 = action 文字 + 左侧 1px 竖线；列内上下键漫游、Enter 提交手输、Esc 关闭。
 * v-model 受控/非受控两用；onChange 携带 (next, prev) 双参数（同值不通知）。
 */
import { computed, nextTick, ref, useId, watch } from "vue";
import { useFloating } from "../_floating";
import Icon from "../Icon/Icon.vue";
import { cx } from "../../utils";
import { buildTimeColumns, normalizeTime, timeParts } from "@weui-skill/core";

export interface TimePickerProps {
  /** 非受控初始值「HH:mm」 */
  defaultValue?: string;
  /** 分钟间隔（1 / 5 / 15 等），默认 1 */
  minuteStep?: number;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

const props = withDefaults(defineProps<TimePickerProps>(), {
  defaultValue: "",
  minuteStep: 1,
  disabled: false,
  placeholder: "HH:mm",
  id: undefined,
  className: undefined,
});

const emit = defineEmits<{ change: [time: string, prev: string] }>();

const model = defineModel<string>("value");

const ownValue = ref(props.defaultValue);
const value = computed(() => model.value ?? ownValue.value ?? "");

const uid = useId();

const open = ref(false);
const draft = ref(value.value);

const { hours, minutes } = buildTimeColumns(props.minuteStep);

const initialParts = timeParts(value.value);
const hour = ref(initialParts.hour);
const minute = ref(initialParts.minute);
// 最近一次 commit 的值：区分「内部 commit」（value 随之变化）与「受控父级未采纳」（value 未变，草稿拉回）
const committed = ref<string | null>(null);
watch(value, (next) => {
  const parts = timeParts(next);
  hour.value = parts.hour;
  minute.value = parts.minute;
  draft.value = next;
});
watch(committed, (c) => {
  if (c === null) return;
  // 受控父级未采纳本次提交（value 未变）→ 草稿拉回受控值，保证显示与受控语义一致
  if (value.value !== c) draft.value = value.value;
  committed.value = null;
});

const panelRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLElement | null>(null);

const floating = useFloating({
  open,
  anchor: inputRef,
  panel: panelRef,
  onClose: () => {
    open.value = false;
  },
  placement: "bottom-start",
  layer: "dropdown",
  returnFocus: false,
});

function commit(next: string, prev: string) {
  if (Object.is(next, prev)) return;
  committed.value = next;
  if (model.value === undefined) ownValue.value = next;
  else model.value = next;
  draft.value = next;
  emit("change", next, prev);
}

function commitDraft() {
  const parsed = normalizeTime(draft.value);
  if (parsed) commit(parsed, value.value);
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value;
  open.value = true;
}

function handleInputKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault();
    commitDraft();
    open.value = false;
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    open.value = true;
  } else if (event.key === "Escape") {
    open.value = false;
  }
}

function pick(kind: "hour" | "minute", cell: string) {
  commit(kind === "hour" ? `${cell}:${minute.value}` : `${hour.value}:${cell}`, value.value);
}

// 列内上下键漫游：沿当前列循环移动
function roving(event: KeyboardEvent, kind: "hour" | "minute") {
  if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
  const cells = Array.from(
    (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(`[role='option'][data-kind='${kind}']`),
  );
  if (!cells.length) return;
  const from = cells.indexOf(document.activeElement as HTMLElement);
  const fallback = Math.max(
    cells.findIndex((cell) => cell.getAttribute("aria-selected") === "true"),
    0,
  );
  let next: number;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = cells.length - 1;
  else {
    const base = from === -1 ? fallback : from;
    next = event.key === "ArrowDown" ? base + 1 : base - 1;
    if (next < 0) next = cells.length - 1;
    else if (next > cells.length - 1) next = 0;
  }
  event.preventDefault();
  cells[next].focus();
}

// 面板打开时把选中项滚到可视区（jsdom 无 scrollIntoView，跳过）
watch(
  [open, value],
  async ([isOpen]) => {
    if (!isOpen) return;
    await nextTick();
    const selected = panelRef.value?.querySelector<HTMLElement>("[aria-selected='true']");
    selected?.scrollIntoView?.({ block: "nearest" });
  },
  { flush: "post" },
);
</script>

<template>
  <span :class="cx('ax-timepicker', props.className)">
    <input
      :id="props.id"
      ref="inputRef"
      type="text"
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="listbox"
      aria-autocomplete="none"
      class="ax-timepicker__input"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :value="draft"
      @input="onInput"
      @focus="open = true"
      @click="open = true"
      @keydown="handleInputKeyDown"
    />
    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        :data-floating-root="floating.rootId"
        :data-placement="floating.placementAttr"
        :style="floating.panelStyle"
        :class="
          cx(
            'ax-floating',
            'ax-floating--dropdown',
            { 'ax-floating--hidden': !floating.visible },
            'ax-timepicker__panel',
          )
        "
        @keydown="floating.panelOnKeyDown"
      >
        <div class="ax-timepicker__cols">
          <div class="ax-timepicker__col" role="group" aria-label="时">
            <div class="ax-timepicker__col-title" aria-hidden="true">时</div>
            <div
              role="listbox"
              :id="`ax-timepicker-${uid}-hour`"
              aria-label="时"
              class="ax-timepicker__cells"
              @keydown="roving($event, 'hour')"
            >
              <button
                v-for="cell in hours"
                :key="cell"
                type="button"
                role="option"
                :aria-selected="hours.includes(hour) && cell === hour"
                :tabindex="hours.includes(hour) && cell === hour ? 0 : -1"
                data-kind="hour"
                :class="
                  cx('ax-timepicker__cell', {
                    'ax-timepicker__cell--selected': hours.includes(hour) && cell === hour,
                  })
                "
                @click="pick('hour', cell)"
              >
                {{ cell }}
              </button>
            </div>
          </div>
          <div class="ax-timepicker__col" role="group" aria-label="分">
            <div class="ax-timepicker__col-title" aria-hidden="true">分</div>
            <div
              role="listbox"
              :id="`ax-timepicker-${uid}-minute`"
              aria-label="分"
              class="ax-timepicker__cells"
              @keydown="roving($event, 'minute')"
            >
              <button
                v-for="cell in minutes"
                :key="cell"
                type="button"
                role="option"
                :aria-selected="minutes.includes(minute) && cell === minute"
                :tabindex="minutes.includes(minute) && cell === minute ? 0 : -1"
                data-kind="minute"
                :class="
                  cx('ax-timepicker__cell', {
                    'ax-timepicker__cell--selected': minutes.includes(minute) && cell === minute,
                  })
                "
                @click="pick('minute', cell)"
              >
                {{ cell }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
    <span aria-hidden="true" class="ax-timepicker__icon">
      <Icon name="clock" size="sm" />
    </span>
  </span>
</template>
