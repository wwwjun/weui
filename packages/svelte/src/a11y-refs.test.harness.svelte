<script lang="ts">
  /** 临时审计夹具：需要 snippet / 子组件组合才能渲染的场景 */
  import Tooltip from "./components/Tooltip/Tooltip.svelte";
  import Dropdown from "./components/Dropdown/Dropdown.svelte";
  import Popover from "./components/Popover/Popover.svelte";
  import Popconfirm from "./components/Popconfirm/Popconfirm.svelte";
  import CheckGroup from "./components/Check/CheckGroup.svelte";
  import Checkbox from "./components/Check/Checkbox.svelte";
  import FloatButtonGroup from "./components/FloatButton/FloatButtonGroup.svelte";
  import FloatButton from "./components/FloatButton/FloatButton.svelte";
  import Icon from "./components/Icon/Icon.svelte";
  import Button from "./components/Button/Button.svelte";
  import Menu from "./components/Menu/Menu.svelte";
  import Form from "./components/Form/Form.svelte";
  import FormGroup from "./components/Form/FormGroup.svelte";
  import Input from "./components/Input/Input.svelte";
  import Banner from "./components/Banner/Banner.svelte";
  import Carousel from "./components/Carousel/Carousel.svelte";
  import Tabs from "./components/Tabs/Tabs.svelte";
  import Accordion from "./components/Accordion/Accordion.svelte";
  import Select from "./components/Select/Select.svelte";
  import AutoComplete from "./components/AutoComplete/AutoComplete.svelte";
  import TimePicker from "./components/TimePicker/TimePicker.svelte";
  import DatePicker from "./components/DatePicker/DatePicker.svelte";
  import DateRangePicker from "./components/DatePicker/DateRangePicker.svelte";
  import Cascader from "./components/Cascader/Cascader.svelte";
  import TreeSelect from "./components/TreeSelect/TreeSelect.svelte";
  import Textarea from "./components/Textarea/Textarea.svelte";
  import Field from "./components/Field/Field.svelte";
  import Modal from "./components/Modal/Modal.svelte";
  import Drawer from "./components/Drawer/Drawer.svelte";
  import { createRawSnippet } from "svelte";

  const selectOptions = [
    { value: "shan", label: "山水" },
    { value: "hua", label: "花鸟" },
  ];

  const slide1 = createRawSnippet(() => ({ render: () => "<div>第一幅</div>" }));
  const slide2 = createRawSnippet(() => ({ render: () => "<div>第二幅</div>" }));

  interface Props {
    case: string;
    open?: boolean;
  }

  let { case: c, open = false }: Props = $props();

  const dropdownItems = [
    { key: "share", label: "分享" },
    { key: "del", label: "删除", danger: true },
  ];

  const menuItems = [
    { key: "shan", label: "山水" },
    {
      key: "album",
      label: "册页",
      children: [
        { key: "album-a", label: "十二开" },
        { key: "album-b", label: "十六开" },
      ],
    },
    { key: "ren", label: "人物" },
  ];
</script>

{#if c === "tooltip"}
  <Tooltip title="装裱术语：以薄纸托画心">
    {#snippet children(args)}
      <button type="button" {...args}>覆背</button>
    {/snippet}
  </Tooltip>
{:else if c === "tooltip-plain"}
  <Tooltip title="纯文本触发">
    {#snippet children(args)}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <span tabindex={0} {...args}>覆背</span>
    {/snippet}
  </Tooltip>
{:else if c === "dropdown"}
  <Dropdown items={dropdownItems} {open} onOpenChange={() => {}}>
    {#snippet trigger(isOpen, toggle)}
      <button type="button" aria-expanded={isOpen} onclick={toggle}>更多操作</button>
    {/snippet}
  </Dropdown>
{:else if c === "popover"}
  <Popover title="装裱说明" content="以宋锦包边，四角加护。" {open} onOpenChange={() => {}}>
    {#snippet trigger(args)}
      <button
        type="button"
        aria-expanded={args.open}
        aria-haspopup={args.haspopup}
        aria-controls={args.controls}
        onclick={args.toggle}
      >说明</button>
    {/snippet}
  </Popover>
{:else if c === "popover-notitle"}
  <Popover content="无标题面板" ariaLabel="装裱说明" {open} onOpenChange={() => {}}>
    {#snippet trigger(args)}
      <button
        type="button"
        aria-expanded={args.open}
        aria-haspopup={args.haspopup}
        aria-controls={args.controls}
        onclick={args.toggle}
      >说明</button>
    {/snippet}
  </Popover>
{:else if c === "popconfirm"}
  <Popconfirm title="确定删除？" description="删除后不可恢复。" danger {open} onOpenChange={() => {}} onConfirm={() => {}}>
    {#snippet trigger(isOpen, toggle)}
      <button type="button" aria-expanded={isOpen} onclick={toggle}>删除画卷</button>
    {/snippet}
  </Popconfirm>
{:else if c === "checkgroup"}
  <CheckGroup label="兴趣爱好">
    <Checkbox defaultChecked>书法</Checkbox>
    <Checkbox indeterminate>绘画</Checkbox>
    <Checkbox>篆刻</Checkbox>
  </CheckGroup>
{:else if c === "floatbuttongroup"}
  <FloatButtonGroup>
    <FloatButton ariaLabel="新建画卷" onClick={() => {}}>
      <Icon name="plus" />
    </FloatButton>
    <FloatButton ariaLabel="消息通知" dot onClick={() => {}}>
      <Icon name="edit" />
    </FloatButton>
  </FloatButtonGroup>
{:else if c === "button"}
  <Button>保存</Button>
  <Button aria-label="关闭" />
  <Button aria-label="加载中按钮" loading />
{:else if c === "menu"}
  <Menu items={menuItems} />
{:else if c === "banner"}
  <Banner>卷轴已装裱完成</Banner>
  <Banner variant="warning" closable>请注意防潮</Banner>
{:else if c === "carousel"}
  <Carousel slides={[slide1, slide2]} ariaLabel="示例轮播" autoplay={false} />
{:else if c === "floatbutton"}
  <FloatButton ariaLabel="新建画卷" onClick={() => {}}>
    <Icon name="plus" />
  </FloatButton>
{:else if c === "duo"}
  <Input label="题名一" error="必填" />
  <Input label="题名二" helperText="提示" />
  <Textarea label="简介一" error="太短" />
  <Textarea label="简介二" helperText="提示" />
  <Button>保存</Button>
  <Button>取消</Button>
  <Tabs items={[{ key: "a", label: "A", content: "甲" }]} />
  <Tabs items={[{ key: "b", label: "B", content: "乙" }]} />
  <Accordion items={[{ key: "x", title: "X", content: "内容" }]} />
  <Accordion items={[{ key: "y", title: "Y", content: "内容" }]} />
  <TimePicker defaultValue="09:05" />
  <TimePicker defaultValue="10:05" />
  <DatePicker defaultValue="2026-01-01" />
  <DatePicker defaultValue="2026-02-01" />
  <DateRangePicker defaultValue={["2026-01-02", "2026-01-09"]} />
  <DateRangePicker defaultValue={["2026-02-02", "2026-02-09"]} />
  <AutoComplete options={[{ value: "山水" }]} />
  <AutoComplete options={[{ value: "花鸟" }]} />
  <Select options={selectOptions} label="题材一" />
  <Select options={selectOptions} label="题材二" />
  <Cascader options={[{ key: "a", title: "宋" }]} />
  <Cascader options={[{ key: "b", title: "元" }]} />
  <TreeSelect data={[{ key: "t", title: "宋" }]} />
  <TreeSelect data={[{ key: "u", title: "元" }]} />
  <CheckGroup label="兴趣一"><Checkbox>甲</Checkbox></CheckGroup>
  <CheckGroup label="兴趣二"><Checkbox>乙</Checkbox></CheckGroup>
  <Tooltip title="提示一">
    {#snippet children(args)}
      <button type="button" {...args}>甲</button>
    {/snippet}
  </Tooltip>
  <Tooltip title="提示二">
    {#snippet children(args)}
      <button type="button" {...args}>乙</button>
    {/snippet}
  </Tooltip>
  <Dropdown items={dropdownItems}>
    {#snippet trigger(isOpen, toggle)}
      <button type="button" aria-expanded={isOpen} onclick={toggle}>菜单一</button>
    {/snippet}
  </Dropdown>
  <Dropdown items={dropdownItems}>
    {#snippet trigger(isOpen, toggle)}
      <button type="button" aria-expanded={isOpen} onclick={toggle}>菜单二</button>
    {/snippet}
  </Dropdown>
  <Popover title="说明一" content="内容一">
    {#snippet trigger(args)}
      <button type="button" aria-expanded={args.open} aria-haspopup={args.haspopup} aria-controls={args.controls} onclick={args.toggle}>说明一</button>
    {/snippet}
  </Popover>
  <Popover title="说明二" content="内容二">
    {#snippet trigger(args)}
      <button type="button" aria-expanded={args.open} aria-haspopup={args.haspopup} aria-controls={args.controls} onclick={args.toggle}>说明二</button>
    {/snippet}
  </Popover>
  <Modal open title="弹窗" />
  <Drawer open title="抽屉" onClose={() => {}} />
{:else if c === "field"}
  <Field
    htmlFor="audit-field-input"
    label="题名"
    error="必填"
    ids={{ helperId: "audit-field-helper", errorId: "audit-field-error", countId: "audit-field-count" }}
  >
    <input id="audit-field-input" />
  </Field>
{:else if c === "form-error"}
  <Form validate={() => ({ title: "请填写题名" })} onSubmit={() => {}}>
    <FormGroup title="画卷登记">
      <Input label="题名" id="audit-form-title" name="title" error="请填写题名" />
    </FormGroup>
    <Button variant="primary" type="submit">提交</Button>
  </Form>
{:else if c === "form"}
  <Form validate={() => ({})} onSubmit={() => {}}>
    <FormGroup title="画卷登记">
      <Input label="题名" id="audit-doc-title" name="title" required />
    </FormGroup>
    <Button variant="primary" type="submit">提交</Button>
  </Form>
{/if}
