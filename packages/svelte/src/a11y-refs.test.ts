import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, it } from "vitest";
import * as Lib from "./index";
import Harness from "./a11y-refs.test.harness.svelte";

/**
 * 全库 aria 引用完整性扫描：
 * 挂载 83 个导出（含关闭态 / 打开态 / 交互展开 / 双实例同屏），
 * 要求文档内所有 aria-labelledby / aria-describedby / aria-controls / aria-owns /
 * aria-activedescendant / aria-details / aria-errormessage / aria-flowto 引用的 id
 * 都在同一份 DOM 里真实存在，且不存在重复 id（$props.id() 多实例不冲突）。
 *
 * 浮层类（Floating）关闭时不渲染面板，因此引用属性必须仅在面板存在时输出。
 */

const REF_ATTRS = [
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
  "aria-owns",
  "aria-activedescendant",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
];

interface Issue {
  scene: string;
  kind: string;
  detail: string;
}

const issues: Issue[] = [];
const summary: string[] = [];

/** 除 aria 之外的 idref 属性（原生 HTML 关联） */
const HTML_IDREF_SELECTORS: Array<[string, string]> = [
  ["for", "label[for], output[for]"],
  ["list", "input[list]"],
  ["form", "[form]"],
  ["headers", "td[headers], th[headers]"],
  ["itemref", "[itemref]"],
];

/** 目标元素是否被隐藏（hidden 或 aria-hidden）——描述/名称引用不应指向它 */
function hiddenTarget(el: Element): boolean {
  return Boolean(el.closest("[hidden], [aria-hidden='true']"));
}

/** 目标元素是否有可访问文本（文本 / aria-label / title / 含 alt 的图片） */
function hasAccessibleText(el: Element): boolean {
  if ((el.textContent ?? "").trim() !== "") return true;
  if (el.hasAttribute("aria-label") || el.hasAttribute("title")) return true;
  return Boolean(el.querySelector("img[alt]:not([alt=''])"));
}

function scan(scene: string) {
  const all = [...document.querySelectorAll<HTMLElement>("[id]")];
  const idCount = new Map<string, number>();
  for (const el of all) idCount.set(el.id, (idCount.get(el.id) ?? 0) + 1);
  for (const [id, n] of idCount) {
    if (id.trim() === "") issues.push({ scene, kind: "空 id", detail: `<${all.find((el) => el.id === id)?.tagName.toLowerCase()}>` });
    else if (n > 1) issues.push({ scene, kind: "重复 id", detail: `${JSON.stringify(id)} ×${n}` });
  }
  let refs = 0;
  for (const attr of REF_ATTRS) {
    for (const el of document.querySelectorAll<HTMLElement>(`[${attr}]`)) {
      const raw = el.getAttribute(attr) ?? "";
      if (raw.trim() === "") {
        issues.push({ scene, kind: "空引用", detail: `<${el.tagName.toLowerCase()}> ${attr}=""` });
        continue;
      }
      for (const id of raw.split(/\s+/)) {
        refs++;
        if (/undefined|null|\[object/.test(id)) {
          issues.push({ scene, kind: "undefined 引用", detail: `[${attr}="${raw}"]` });
          continue;
        }
        const target = document.getElementById(id);
        if (!target) {
          issues.push({ scene, kind: "悬空引用", detail: `<${el.tagName.toLowerCase()}> ${attr}="${id}"` });
          continue;
        }
        // 名称/描述引用指向隐藏或无文本的节点 → 可访问名称/描述实际为空
        if (attr === "aria-labelledby" || attr === "aria-describedby") {
          if (hiddenTarget(target)) {
            issues.push({ scene, kind: "引用目标被隐藏", detail: `[${attr}="${id}"] → ${target.tagName.toLowerCase()}` });
          } else if (!hasAccessibleText(target)) {
            issues.push({ scene, kind: "引用目标文本为空", detail: `[${attr}="${id}"] → ${target.tagName.toLowerCase()}` });
          }
        } else if (attr === "aria-activedescendant" && hiddenTarget(target)) {
          issues.push({ scene, kind: "活动项被隐藏", detail: `[${attr}="${id}"] → ${target.tagName.toLowerCase()}` });
        }
      }
    }
  }
  // 原生 idref 属性
  for (const [attr, selector] of HTML_IDREF_SELECTORS) {
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      const raw = (el.getAttribute(attr) ?? "").trim();
      if (raw === "") {
        issues.push({ scene, kind: "空引用", detail: `<${el.tagName.toLowerCase()}> ${attr}=""` });
        continue;
      }
      for (const id of raw.split(/\s+/)) {
        refs++;
        if (/undefined|null|\[object/.test(id)) {
          issues.push({ scene, kind: "undefined 引用", detail: `<${el.tagName.toLowerCase()}> ${attr}="${raw}"` });
          continue;
        }
        if (!document.getElementById(id)) {
          issues.push({ scene, kind: "悬空引用", detail: `<${el.tagName.toLowerCase()}> ${attr}="${id}"` });
        }
      }
    }
  }
  summary.push(`${scene}: ids=${all.length} refs=${refs}`);
}

/** 场景内自检：面板确实打开了，避免「点空」导致假通过 */
function must(selector: string, what: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`未出现${what}（${selector}）`);
  return el;
}

async function scene(name: string, fn: () => Promise<unknown> | unknown) {
  await cleanup();
  document.body.innerHTML = "";
  try {
    await fn();
  } catch (error) {
    issues.push({ scene: name, kind: "渲染/交互异常", detail: String((error as Error)?.message ?? error ?? "").split("\n")[0] ?? "" });
    return;
  }
  await tick();
  await new Promise((r) => setTimeout(r, 0));
  await tick();
  scan(name);
}

const STATIC_PROPS: Record<string, Record<string, unknown>> = {
  Floating: { open: false, onClose() {} },
  Icon: { name: "check" },
  Tabs: { items: [{ key: "a", label: "A" }] },
  Breadcrumb: { items: [{ key: "h", title: "首页", href: "#" }, { key: "c", title: "花鸟卷" }] },
  Pagination: { total: 50 },
  Menu: { items: [{ key: "a", label: "A" }] },
  Select: { options: [{ value: "a", label: "A" }] },
  Modal: { open: false },
  Drawer: { open: false },
  Toast: { open: false },
  Notification: { open: false },
  Segmented: { options: [{ label: "A", value: "a" }] },
  AutoComplete: { options: [{ value: "a" }] },
  Tree: { data: [{ key: "a", title: "A" }] },
  TreeSelect: { data: [{ key: "a", title: "A" }] },
  Cascader: { options: [{ key: "a", title: "A" }] },
  Transfer: { data: [{ key: "a", title: "A" }] },
  Table: { columns: [{ key: "a", title: "A" }], data: [] },
  Anchor: { items: [{ key: "a", title: "A", href: "#audit-a" }], ariaLabel: "目录" },
  Accordion: { items: [{ key: "a", title: "A", content: "x" }] },
  Steps: { items: [{ title: "A" }] },
  Statistic: { title: "A", value: 1 },
  Timeline: { items: [{ key: "a", title: "A", time: "2026", status: "done" }] },
  Descriptions: { items: [{ label: "A", value: "B" }] },
  Result: { title: "OK" },
  Link: { href: "#" },
  Image: { src: "https://example.test/x.png", alt: "示例图" },
  List: {
    items: [
      {
        key: "a",
        title: "A",
        description: "说明",
        extra: "附加",
        actions: [{ key: "x", label: "查看", onClick() {} }],
      },
    ],
  },
};

/** 需要 snippet / 组合子组件渲染的组件，由 Harness 场景覆盖 */
const HARNESS_ONLY = new Set([
  "Tooltip",
  "Popover",
  "Popconfirm",
  "CheckGroup",
  "FloatButtonGroup",
  "Dropdown",
  "FloatButton",
  "Carousel",
  "Banner",
  "Field",
]);

const options = [
  { value: "shan", label: "山水" },
  { value: "hua", label: "花鸟" },
];

const treeData = [{ key: "a", title: "宋代", children: [{ key: "b", title: "北宋" }] }];

describe("全库 aria 引用完整性", () => {
  it("全部导出与状态无悬空引用 / 重复 id", async () => {
    // 1) 全量导出静态渲染（最小 props）
    const names = Object.keys(Lib).filter(
      (n) => /^[A-Z]/.test(n) && typeof (Lib as Record<string, unknown>)[n] === "function",
    );
    for (const name of names) {
      if (HARNESS_ONLY.has(name)) continue;
      await scene(`静态:${name}`, () => {
        render((Lib as Record<string, any>)[name], { props: STATIC_PROPS[name] ?? {} });
      });
    }

    // 2) 输入类 a11y 文案关联
    const { Input, Textarea, InputNumber, Search, Form } = Lib;
    await scene("Input(label+error+required+helper)", () =>
      render(Input, { props: { label: "姓名", error: "必填", helperText: "提示", required: true, value: "" } }),
    );
    await scene("Input(label+helper+count 超限)", () =>
      render(Input, { props: { label: "简介", helperText: "最多 5 字", showCount: true, maxLength: 5, value: "123456" } }),
    );
    await scene("Input(仅 helper)", () =>
      render(Input, { props: { label: "简介", helperText: "提示", value: "" } }),
    );
    await scene("Input(仅 error)", () => render(Input, { props: { label: "简介", error: "出错", value: "" } }));
    await scene("Textarea(label+error+required)", () =>
      render(Textarea, { props: { label: "简介", error: "太短", helperText: "提示", required: true } }),
    );
    await scene("Textarea(label+helper+count 超限)", () =>
      render(Textarea, {
        props: { label: "简介", helperText: "最多 5 字", showCount: true, maxLength: 5, defaultValue: "123456" },
      }),
    );
    await scene("InputNumber(label+error+helper)", () =>
      render(InputNumber, { props: { label: "年代", error: "不合规", helperText: "提示", value: 1 } }),
    );
    await scene("Search(value+emptyText)", () =>
      render(Search, { props: { value: "画", emptyText: "无结果", ariaLabel: "搜索" } }),
    );
    await scene("Form", () => render(Form, { props: { validate: () => ({}), onSubmit: () => {} } }));
    await scene("Harness:form", () => render(Harness, { props: { case: "form" } }));

    // 3) 选择类：关闭态 + 打开态（断言面板确实出现）
    const { Select, DatePicker, DateRangePicker, TimePicker, Cascader, TreeSelect, AutoComplete } = Lib;
    await scene("Select 静态(label)", () =>
      render(Select, { props: { options, label: "题材", placeholder: "请选择" } }),
    );
    await scene("Select 打开(label)", async () => {
      render(Select, { props: { options, label: "题材", placeholder: "请选择" } });
      await tick();
      fireEvent.click(must('[aria-haspopup="listbox"]', "Select 触发器"));
      await tick();
      must('[role="listbox"]', "Select 面板");
    });
    await scene("DatePicker 静态", () => render(DatePicker, { props: { defaultValue: "2026-12-31" } }));
    await scene("DatePicker 打开", async () => {
      render(DatePicker, { props: { defaultValue: "2026-12-31" } });
      await tick();
      fireEvent.click(must('[role="combobox"]', "DatePicker 输入框"));
      await tick();
      must('[role="grid"]', "DatePicker 面板");
    });
    await scene("DateRangePicker 静态", () =>
      render(DateRangePicker, { props: { defaultValue: ["2026-01-05", "2026-01-18"] } }),
    );
    await scene("DateRangePicker 打开", async () => {
      render(DateRangePicker, { props: { defaultValue: ["2026-01-05", "2026-01-18"] } });
      await tick();
      fireEvent.click(must('[role="combobox"], input', "DateRangePicker 输入框"));
      await tick();
      must('[role="grid"]', "DateRangePicker 面板");
    });
    await scene("TimePicker 静态", () => render(TimePicker, { props: { defaultValue: "09:05" } }));
    await scene("TimePicker 打开", async () => {
      render(TimePicker, { props: { defaultValue: "09:05" } });
      await tick();
      fireEvent.click(must('[role="combobox"]', "TimePicker 输入框"));
      await tick();
      must('[role="listbox"]', "TimePicker 面板");
    });
    await scene("Cascader 静态", () =>
      render(Cascader, { props: { options: [{ key: "a", title: "宋代", children: [{ key: "b", title: "北宋" }] }] } }),
    );
    await scene("Cascader 打开", async () => {
      render(Cascader, { props: { options: [{ key: "a", title: "宋代", children: [{ key: "b", title: "北宋" }] }] } });
      await tick();
      fireEvent.click(must('[aria-haspopup="tree"]', "Cascader 触发器"));
      await tick();
      must('[role="tree"]', "Cascader 面板");
    });
    await scene("TreeSelect 静态", () => render(TreeSelect, { props: { data: treeData } }));
    await scene("TreeSelect 打开", async () => {
      render(TreeSelect, { props: { data: treeData } });
      await tick();
      fireEvent.click(must('[aria-haspopup="tree"]', "TreeSelect 触发器"));
      await tick();
      must('[role="tree"]', "TreeSelect 面板");
    });
    await scene("AutoComplete 静态", () =>
      render(AutoComplete, { props: { options: [{ value: "山水" }, { value: "花鸟" }] } }),
    );
    await scene("AutoComplete 输入打开", async () => {
      render(AutoComplete, { props: { options: [{ value: "山水" }, { value: "花鸟" }] } });
      await tick();
      const input = must('[role="combobox"]', "AutoComplete 输入框") as HTMLInputElement;
      fireEvent.input(input, { target: { value: "山" } });
      await tick();
      must('[role="listbox"]', "AutoComplete 面板");
    });
    await scene("AutoComplete 输入+ArrowDown", async () => {
      render(AutoComplete, { props: { options: [{ value: "山水" }, { value: "花鸟" }] } });
      await tick();
      const input = must('[role="combobox"]', "AutoComplete 输入框") as HTMLInputElement;
      fireEvent.input(input, { target: { value: "山" } });
      await tick();
      fireEvent.keyDown(input, { key: "ArrowDown" });
      await tick();
      must('[aria-activedescendant]', "AutoComplete 活动项");
    });

    // 4) 浮层类 harness：关闭态不输出悬空引用，打开态引用命中
    for (const c of ["tooltip", "tooltip-plain"]) {
      await scene(`Harness:${c} 关闭`, () => render(Harness, { props: { case: c } }));
      await scene(`Harness:${c} 悬停打开`, async () => {
        render(Harness, { props: { case: c } });
        await tick();
        const trigger = document.querySelector<HTMLElement>("button") ?? document.querySelector<HTMLElement>("span[tabindex]");
        if (!trigger) throw new Error("未找到 Tooltip 触发器");
        fireEvent.mouseEnter(trigger);
        await tick();
        must('[role="tooltip"]', "Tooltip 面板");
      });
    }
    for (const c of ["dropdown", "popover", "popover-notitle", "popconfirm"]) {
      await scene(`Harness:${c} 关闭`, () => render(Harness, { props: { case: c, open: false } }));
      await scene(`Harness:${c} 打开`, () => {
        render(Harness, { props: { case: c, open: true } });
      });
    }
    await scene("Harness:dropdown 打开断言", async () => {
      render(Harness, { props: { case: "dropdown", open: true } });
      await tick();
      must('[role="menu"]', "Dropdown 面板");
    });
    await scene("Harness:popover 打开断言", async () => {
      render(Harness, { props: { case: "popover", open: true } });
      await tick();
      must(".ax-popover", "Popover 面板");
    });
    await scene("Harness:popconfirm 打开断言", async () => {
      render(Harness, { props: { case: "popconfirm", open: true } });
      await tick();
      must(".ax-popconfirm", "Popconfirm 面板");
    });

    // 5) 其它可打开组件
    await scene("Floating 打开", () =>
      render(Lib.Floating, { props: { open: true, onClose() {}, id: "audit-floating", role: "tooltip", layer: "tooltip" } }),
    );
    await scene("Modal 打开(标题)", () => render(Lib.Modal, { props: { open: true, title: "标题" } }));
    await scene("Modal 打开(确认形态)", () =>
      render(Lib.Modal, { props: { open: true, title: "确认删除", confirm: true, danger: true } }),
    );
    await scene("Drawer 打开(标题)", () => render(Lib.Drawer, { props: { open: true, title: "抽屉标题", onClose() {} } }));
    await scene("Toast 打开", () =>
      render(Lib.Toast, { props: { open: true, content: "已保存", type: "success", duration: 0 } }),
    );
    await scene("Notification 打开", () =>
      render(Lib.Notification, { props: { open: true, title: "画卷已生成", content: "点击查看", type: "success" } }),
    );
    await scene("Tabs(混合 content)", () =>
      render(Lib.Tabs, {
        props: {
          items: [
            { key: "a", label: "山水", content: "面板A" },
            { key: "b", label: "花鸟" },
          ],
        },
      }),
    );
    await scene("Accordion(defaultOpenKey)", () =>
      render(Lib.Accordion, {
        props: {
          items: [
            { key: "a", title: "第一节", content: "正文一" },
            { key: "b", title: "第二节", content: "正文二" },
          ],
          defaultOpenKey: "a",
        },
      }),
    );
    await scene("Tree(defaultExpandedKeys)", () =>
      render(Lib.Tree, {
        props: {
          data: [{ key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }] }],
          defaultExpandedKeys: ["song"],
        },
      }),
    );
    await scene("CheckGroup(label)", () => render(Harness, { props: { case: "checkgroup" } }));
    await scene("Button(文本/图标/加载)", () => render(Harness, { props: { case: "button" } }));
    await scene("Menu(静态)", () => render(Harness, { props: { case: "menu" } }));
    await scene("Menu(展开子菜单)", async () => {
      render(Harness, { props: { case: "menu" } });
      await tick();
      fireEvent.click(must('[aria-haspopup="menu"]', "Menu 子菜单触发器"));
      await tick();
      if (document.querySelectorAll('[role="menu"]').length < 2) throw new Error("子菜单未展开");
    });
    await scene("FloatButtonGroup(静态)", () => render(Harness, { props: { case: "floatbuttongroup" } }));
    await scene("Image(加载成功+预览打开)", async () => {
      render(Lib.Image, { props: { src: "https://example.test/x.png", alt: "示例图" } });
      await tick();
      fireEvent.load(must("img", "Image 图片"));
      await tick();
      fireEvent.click(must(".ax-image__open", "Image 预览按钮"));
      await tick();
      must('[role="dialog"]', "Image 预览 Modal");
    });
    await scene("Table(selectable+列设置)", () =>
      render(Lib.Table, {
        props: {
          columns: [
            { key: "name", title: "题名" },
            { key: "year", title: "年代" },
          ],
          data: [{ key: "1", name: "溪山行旅图", year: "北宋" }],
          selectable: true,
          settingsKey: "audit-table",
        },
      }),
    );
    await scene("Harness:field", () => render(Harness, { props: { case: "field" } }));
    await scene("Harness:form-error", async () => {
      render(Harness, { props: { case: "form-error" } });
      await tick();
      fireEvent.click(must("button[type='submit']", "提交按钮"));
      await tick();
      must('[aria-invalid="true"]', "错误态控件");
    });
    await scene("Harness:banner", () => render(Harness, { props: { case: "banner" } }));
    await scene("Harness:carousel", () => render(Harness, { props: { case: "carousel" } }));
    await scene("Harness:floatbutton", () => render(Harness, { props: { case: "floatbutton" } }));

    // 6) 更多交互状态：选中 / 展开 / 关闭 / 清空 / 浮层，确认状态切换后引用不悬空
    await scene("Select 打开并选中后关闭", async () => {
      render(Select, { props: { options, label: "题材", placeholder: "请选择" } });
      await tick();
      fireEvent.click(must('[aria-haspopup="listbox"]', "Select 触发器"));
      await tick();
      must('[role="listbox"]', "Select 面板");
      fireEvent.click(must('[role="option"]', "Select 选项"));
      await tick();
      if (document.querySelector('[role="listbox"]')) throw new Error("Select 选中后面板未关闭");
    });
    await scene("Cascader 逐级展开第二列", async () => {
      render(Cascader, {
        props: { options: [{ key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }] }] },
      });
      await tick();
      fireEvent.click(must('[aria-haspopup="tree"]', "Cascader 触发器"));
      await tick();
      fireEvent.click(must('[role="treeitem"]', "Cascader 一级项"));
      await tick();
      must("[data-cascader-depth='1']", "Cascader 第二列");
    });
    await scene("TreeSelect 展开节点并选中", async () => {
      render(TreeSelect, { props: { data: treeData } });
      await tick();
      fireEvent.click(must('[aria-haspopup="tree"]', "TreeSelect 触发器"));
      await tick();
      const expand = document.querySelector<HTMLElement>('button[aria-label="展开 宋代"]');
      if (!expand) throw new Error("未找到展开按钮");
      fireEvent.click(expand);
      await tick();
      const leaf = [...document.querySelectorAll<HTMLElement>("[role='treeitem']")].find((el) =>
        (el.textContent ?? "").includes("北宋"),
      );
      if (!leaf) throw new Error("未出现子节点");
      fireEvent.click(leaf);
      await tick();
    });
    await scene("TimePicker 打开并选中", async () => {
      render(TimePicker, { props: { defaultValue: "09:05" } });
      await tick();
      fireEvent.click(must('[role="combobox"]', "TimePicker 输入框"));
      await tick();
      must('[role="listbox"]', "TimePicker 面板");
      fireEvent.click(must('[role="option"]', "TimePicker 选项"));
      await tick();
    });
    await scene("DatePicker 打开并点选日期", async () => {
      render(DatePicker, { props: { defaultValue: "2026-03-15" } });
      await tick();
      fireEvent.click(must('[role="combobox"]', "DatePicker 输入框"));
      await tick();
      must('[role="grid"]', "DatePicker 面板");
      fireEvent.click(must("[data-date]", "日期格"));
      await tick();
    });
    await scene("DateRangePicker 选半程并悬停", async () => {
      render(DateRangePicker, { props: { defaultValue: ["2026-03-05", "2026-03-18"] } });
      await tick();
      fireEvent.click(must("input", "DateRangePicker 输入框"));
      await tick();
      must('[role="grid"]', "日期面板");
      fireEvent.click(must("[data-date]", "日期格"));
      await tick();
      fireEvent.mouseEnter(must("[data-date]", "日期格"));
      await tick();
    });
    await scene("AutoComplete 输入并选中后关闭", async () => {
      render(AutoComplete, { props: { options: [{ value: "山水" }, { value: "花鸟" }] } });
      await tick();
      const input = must('[role="combobox"]', "AutoComplete 输入框") as HTMLInputElement;
      fireEvent.input(input, { target: { value: "山" } });
      await tick();
      fireEvent.click(must('[role="option"]', "AutoComplete 选项"));
      await tick();
    });
    await scene("Harness:tooltip 焦点打开再失焦", async () => {
      render(Harness, { props: { case: "tooltip" } });
      await tick();
      const trigger = must("button", "Tooltip 触发器");
      fireEvent.focusIn(trigger);
      await tick();
      must('[role="tooltip"]', "Tooltip 面板");
      fireEvent.focusOut(trigger);
      await tick();
    });
    await scene("Search 有值显示清除按钮", async () => {
      render(Lib.Search, { props: { value: "山水", ariaLabel: "搜索" } });
      await tick();
      must(".ax-search__clear", "清除按钮");
      fireEvent.click(must(".ax-search__clear", "清除按钮"));
      await tick();
    });
    await scene("Upload 文件列表三种状态", () =>
      render(Lib.Upload, {
        props: {
          fileList: [
            { key: "1", name: "a.png", status: "uploading" },
            { key: "2", name: "b.png", status: "success" },
            { key: "3", name: "c.png", status: "error", reason: "格式不支持" },
          ],
        },
      }),
    );
    await scene("Table 打开列设置浮层", async () => {
      render(Lib.Table, {
        props: {
          columns: [
            { key: "name", title: "题名" },
            { key: "year", title: "年代" },
          ],
          data: [{ key: "1", name: "溪山行旅图", year: "北宋" }],
          settingsKey: "audit-table-settings",
        },
      });
      await tick();
      const btn = [...document.querySelectorAll<HTMLElement>("button")].find((el) =>
        (el.getAttribute("aria-label") ?? el.textContent ?? "").includes("列设置"),
      );
      if (!btn) throw new Error("未找到列设置按钮");
      fireEvent.click(btn);
      await tick();
      must('[role="menu"]', "列设置菜单");
    });
    await scene("Input 显式 id + 错误", () =>
      render(Input, { props: { id: "audit-explicit-input", label: "题名", error: "必填" } }),
    );
    await scene("InputNumber 显式 id + 错误", () =>
      render(InputNumber, { props: { id: "audit-explicit-num", label: "年代", error: "不合规" } }),
    );
    await scene("Modal 无标题打开(aria-label)", () =>
      render(Lib.Modal, { props: { open: true, "aria-label": "提示" } }),
    );
    await scene("Drawer 无标题打开(aria-label)", () =>
      render(Lib.Drawer, { props: { open: true, onClose() {}, "aria-label": "提示" } }),
    );

    // 7) 双实例同屏：自动 id 不重复
    await scene("Harness:duo 双实例", () => render(Harness, { props: { case: "duo" } }));

    console.log(`\n场景 ${summary.length} 个，问题 ${issues.length} 条`);
    if (issues.length) {
      const grouped = new Map<string, Issue[]>();
      for (const it of issues) {
        grouped.set(it.kind, [...(grouped.get(it.kind) ?? []), it]);
      }
      for (const [kind, list] of grouped) {
        console.log(`\n## ${kind}（${list.length}）`);
        for (const it of list) console.log(`  - [${it.scene}] ${it.detail}`);
      }
    }
    expect(issues).toEqual([]);
  }, 120000);
});
