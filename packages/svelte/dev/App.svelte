<script lang="ts">
  /**
   * Playground：全部导出组件的变体与状态联调页（对照 React 版 dev/main.tsx）。
   * 差异：snippet 传插槽（Tooltip/Popover/Popconfirm trigger、Card 封面与操作、
   * Carousel 幻灯片、Banner action、Result 按钮、Space 分隔符）。
   */
  import {
    Accordion,
    Alert,
    applyTheme,
    Anchor,
    AutoComplete,
    Avatar,
    AvatarGroup,
    BackTop,
    Badge,
    Banner,
    Breadcrumb,
    Button,
    Calendar,
    Card,
    Carousel,
    Cascader,
    CheckGroup,
    Checkbox,
    Code,
    Col,
    CopyButton,
    DatePicker,
    Descriptions,
    Divider,
    Drawer,
    Dropdown,
    Empty,
    FloatButton,
    FloatButtonGroup,
    Form,
    FormGroup,
    getTheme,
    Icon,
    Image,
    Input,
    InputNumber,
    Kbd,
    Layout,
    LayoutContent,
    LayoutFooter,
    LayoutHeader,
    LayoutSider,
    Link,
    List,
    Mark,
    Menu,
    Modal,
    Notification,
    Pagination,
    Paragraph,
    Popconfirm,
    Popover,
    Progress,
    Radio,
    Rate,
    Result,
    Row,
    Search,
    Segmented,
    Select,
    Skeleton,
    Slider,
    Space,
    Spinner,
    Statistic,
    Steps,
    Switch,
    Table,
    Tabs,
    Tag,
    Text,
    THEME_ATTRIBUTE,
    Textarea,
    Timeline,
    TimePicker,
    Title,
    Toast,
    Tooltip,
    Transfer,
    Tree,
    TreeSelect,
    Upload,
    type PopoverTriggerArgs,
    type TableColumn,
    type TableRowData,
  } from "../src/index";

  let dark = $state(document.documentElement.getAttribute(THEME_ATTRIBUTE) === "dark");
  let note = $state(false);
  let modal = $state(false);
  let drawer = $state(false);
  let toast = $state(false);

  const mountOptions = [
    { value: "shan", label: "山水画" },
    { value: "hua", label: "花鸟册" },
    { value: "ren", label: "人物卷" },
    { value: "mo", label: "墨竹" },
  ];

  const tabItems = [
    { key: "shan", label: "山水" },
    { key: "hua", label: "花鸟" },
    { key: "ren", label: "人物", disabled: true },
  ];

  const tableColumns: TableColumn[] = [
    { key: "title", title: "画作" },
    { key: "author", title: "作者" },
    { key: "year", title: "年份", align: "right", sorter: (a, b) => Number(a.year) - Number(b.year) },
  ];
  const tableData: TableRowData[] = [
    { key: "r1", title: "溪山行旅", author: "范宽", year: 1000, children: [{ key: "r1a", title: "仿本 A", author: "佚名", year: 1500 }] },
    { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
    { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
  ];
  const treeData = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代" },
  ];
  const cascaderOptions = treeData;
  const transferData = [
    { key: "shan", title: "山水" },
    { key: "hua", title: "花鸟" },
    { key: "ren", title: "人物" },
    { key: "mo", title: "墨竹" },
  ];
  const anchorItems = [
    { key: "a", title: "题跋", href: "#play-anchor-a" },
    { key: "b", title: "鉴藏", href: "#play-anchor-b" },
    { key: "c", title: "著录", href: "#play-anchor-c" },
  ].map((item) => ({ ...item, children: [{ key: `${item.key}-1`, title: `${item.title} · 子目`, href: item.href }] }));
</script>

<!-- 各 Section 的局部 snippet -->
{#snippet splitDot()}·{/snippet}
{#snippet searchIcon()}<Icon name="search" size="sm" />{/snippet}
{#snippet alertInfoTitle()}提示{/snippet}
{#snippet popoverTrigger(args: PopoverTriggerArgs)}
  <Button variant="ghost" aria-expanded={args.open} aria-haspopup={args.haspopup} aria-controls={args.controls} onclick={args.toggle}>说明</Button>
{/snippet}
{#snippet popconfirmTrigger(open: boolean, toggle: () => void)}
  <Button variant="danger" aria-expanded={open} onclick={toggle}>删除画卷</Button>
{/snippet}

{#snippet cardActions()}
  <Button size="sm" variant="ghost">收藏</Button>
  <Button size="sm">查看</Button>
{/snippet}
{#snippet cardCover()}
  <img src="/missing-cover.png" alt="" />
{/snippet}
{#snippet alertTitle()}湿度超标{/snippet}
{#snippet cardTitle()}雪景寒林{/snippet}

{#snippet resultPrimary()}
  <Button variant="primary">查看进度</Button>
{/snippet}
{#snippet resultSecondary()}
  <Button>返回列表</Button>
{/snippet}

{#snippet bannerAction()}
  <Link href="#play-banner-link">查看公告</Link>
{/snippet}

{#snippet slide1()}<div style="padding: var(--space-xl); text-align: center;">《溪山行旅》</div>{/snippet}
{#snippet slide2()}<div style="padding: var(--space-xl); text-align: center;">《早春图》</div>{/snippet}
{#snippet slide3()}<div style="padding: var(--space-xl); text-align: center;">《千里江山》</div>{/snippet}

<div class="page">
  <header class="top">
    <strong>宋代美学 · Svelte 组件（全量联调）</strong>
    <Switch
      checked={dark}
      onchange={(event: Event) => {
        const next = (event.currentTarget as HTMLInputElement).checked;
        dark = next;
        applyTheme(next ? "dark" : "light");
      }}
    >
      深色
    </Switch>
  </header>

  <section>
    <h2>Button</h2>
    <p>主 / 次 / 文字 / 危险；sm 32 / md 40 / lg 48；加载保留原宽</p>
    <div class="row">
      <Button variant="primary">保存</Button>
      <Button>取消</Button>
      <Button variant="ghost">文字按钮</Button>
      <Button variant="danger">删除</Button>
      <Button dashed>添加一项</Button>
    </div>
    <div class="row">
      <Button size="sm">小</Button>
      <Button size="md">中</Button>
      <Button size="lg">大</Button>
      <Button loading>提交中</Button>
      <Button variant="primary" disabled>已禁用</Button>
      <Button aria-label="搜索" icon={searchIcon} />
    </div>
  </section>

  <section>
    <h2>Typography</h2>
    <p>宋体标题 1–4 级；六档字号；行内 code / mark；复制按钮</p>
    <Title level={2}>溪山行旅图</Title>
    <Text size="sm">范宽，北宋。</Text>
    <Mark>绢本水墨</Mark>
    <Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>
      大山堂堂、主峰突兀的北宋全景构图，山头作密林点缀，雨点皴法。
    </Paragraph>
    <div class="row">
      <Code>font-family: song</Code>
      <Kbd>⌘</Kbd>
      <Kbd>C</Kbd>
      <CopyButton text="溪山行旅图" />
    </div>
  </section>

  <section>
    <h2>Input / Textarea / Search / InputNumber / AutoComplete</h2>
    <p>输入族联调；Search 防抖回车</p>
    <div class="grid">
      <Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />
      <Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />
      <Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />
      <Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />
      <Search placeholder="检索画卷" onSearch={() => undefined} />
      <InputNumber label="件数" defaultValue={1} min={1} max={9} />
      <AutoComplete options={mountOptions} placeholder="输入建议…" />
    </div>
  </section>

  <section>
    <h2>Checkbox / Radio / Switch / Segmented / Rate / Slider</h2>
    <p>选择族联调</p>
    <CheckGroup label="兴趣爱好">
      <Checkbox defaultChecked>书法</Checkbox>
      <Checkbox indeterminate>绘画</Checkbox>
      <Checkbox>篆刻</Checkbox>
      <Checkbox disabled>已停用</Checkbox>
    </CheckGroup>
    <CheckGroup label="装裱形式" class="play-mt">
      <Radio name="mount" defaultChecked>立轴</Radio>
      <Radio name="mount">手卷</Radio>
      <Radio name="mount" disabled>册页</Radio>
    </CheckGroup>
    <div class="row play-mt">
      <Switch defaultChecked>邮件通知</Switch>
      <Switch disabled>已停用</Switch>
    </div>
    <div class="row play-mt">
      <Segmented ariaLabel="视图" options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }]} />
      <Rate defaultValue={4} ariaLabel="评分" />
    </div>
    <div class="play-mt" style="max-width: 320px;">
      <Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />
    </div>
  </section>

  <section>
    <h2>Select / Tag / Field</h2>
    <p>下划线触发器；多选回显可移除</p>
    <div class="grid">
      <Select options={mountOptions} defaultValue={["shan"]} label="画类" />
      <Select options={mountOptions} multiple defaultValue={["shan", "hua"]} label="多选" />
    </div>
    <div class="row play-mt">
      <Tag>山水</Tag>
      <Tag variant="soft">人物</Tag>
      <Tag variant="solid">精选</Tag>
      <Tag closable onclose={() => (note = true)}>花鸟 ×</Tag>
      <Tag selectable defaultPressed count={12}>水墨</Tag>
      <Tag selectable count={0}>无存量</Tag>
    </div>
    {#if note}
      <p>「花鸟」的关闭回调已触发（组件库本身不移除标签，由业务决定）。</p>
    {/if}
  </section>

  <section>
    <h2>Avatar / Badge / Card / Alert / Empty / Link</h2>
    <p>展示族联调</p>
    <div class="row">
      <Avatar>苏</Avatar>
      <Avatar src="/missing.png" alt="佚名">佚</Avatar>
      <AvatarGroup max={3}>
        <Avatar>米芾</Avatar>
        <Avatar>赵佶</Avatar>
        <Avatar>黄庭坚</Avatar>
        <Avatar>蔡襄</Avatar>
      </AvatarGroup>
      <Badge count={5} overflow={99}><Button size="sm">消息</Button></Badge>
      <Badge dot dotLabel="有新内容"><Button size="sm">更新</Button></Badge>
    </div>
    <div class="row play-mt" style="align-items: stretch;">
      <Card title={cardTitle} cover={cardCover} actions={[cardActions]}>
        <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>
      </Card>
      <div style="flex: 1;">
        <Alert variant="info" title={alertInfoTitle}>字画修复前需先除尘。</Alert>
        <Alert variant="danger" urgent title={alertTitle} closable>请立即开启除湿。</Alert>
        <Empty scene="no-results" title="未找到画卷" description="换个关键词试试" />
      </div>
    </div>
    <div class="row">
      <span>正文里的<Link href="#play-link">使用指南</Link>，以及</span>
      <Link href="#play-next" standalone>下一步</Link>
      <Spinner size="sm" />
      <Spinner label="正在加载" />
    </div>
    <Divider>或以下方式</Divider>
    <Divider dashed />
  </section>

  <section>
    <h2>Tabs / Breadcrumb / Pagination / Menu 路径</h2>
    <p>导航族联调</p>
    <Breadcrumb
      items={[
        { title: "藏画", onClick: () => undefined },
        { title: "宋", onClick: () => undefined },
        { title: "范宽", onClick: () => undefined },
        { title: "溪山行旅" },
      ]}
    />
    <Tabs items={tabItems} />
    <Pagination total={86} defaultPageSize={10} showJump />
    <Menu
      defaultSelectedKey="shan"
      items={[
        { type: "group", key: "g1", label: "画类", children: [{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }] },
        { key: "ren", label: "人物" },
      ]}
    />
  </section>

  <section>
    <h2>List / Accordion / Steps / Timeline</h2>
    <p>结构化数据联调</p>
    <List
      items={[
        { key: "1", title: "溪山行旅图", description: "北宋 · 范宽", actions: [{ key: "a", label: "详情" }] },
        { key: "2", title: "早春图", description: "北宋 · 郭熙", actions: [{ key: "a", label: "详情" }] },
      ]}
    />
    <Accordion
      items={[
        { key: "a", title: "什么是雨点皴?", content: "以中锋直点，密集如雨。" },
        { key: "b", title: "绢本如何保存?", content: "恒温恒湿，避光。" },
      ]}
    />
    <Steps current={1} items={[{ key: "1", title: "除尘" }, { key: "2", title: "揭裱" }, { key: "3", title: "全色" }, { key: "4", title: "装轴" }]} />
    <Timeline
      items={[
        { key: "1", title: "1958 年入藏", status: "finish" },
        { key: "2", title: "2024 年修复立项", status: "process" },
        { key: "3", title: "预计 2026 年完成" },
      ]}
    />
  </section>

  <section>
    <h2>Descriptions / Statistic / Result</h2>
    <p>键值与结果联调</p>
    <Descriptions
      bordered
      title="画作档案"
      items={[
        { key: "author", label: "作者", value: "范宽" },
        { key: "dynasty", label: "朝代", value: "北宋" },
        { key: "medium", label: "材质", value: "绢本水墨" },
      ]}
    />
    <div class="row">
      <Statistic title="馆藏宋画" value={1287} />
      <Statistic title="同比新增" value={3.2} precision={1} suffix="%" trend="up" />
      <Statistic title="待修复" value={23} trend="down" trendText="较上月减少" />
    </div>
    <Result status="success" title="提交成功" description="修复申请已受理。" primaryAction={resultPrimary} secondaryAction={resultSecondary} />
  </section>

  <section>
    <h2>Space / Row / Col / Layout / Icon</h2>
    <p>布局族联调</p>
    <Space size="md" split={splitDot}>
      <Text size="sm">竖排</Text>
      <Text size="sm">横排</Text>
      <Text size="sm">带分隔</Text>
    </Space>
    <Row gutter="md">
      <Col span={6}><div style="background: var(--color-surface-muted); padding: var(--space-sm);">span 6</div></Col>
      <Col span={6}><div style="background: var(--color-surface-muted); padding: var(--space-sm);">span 6</div></Col>
    </Row>
    <div class="row">
      <Icon name="down" />
      <Icon name="check" />
      <Icon name="warning" />
      <Icon name="file" />
    </div>
    <div class="play-mt" style="border: var(--border-thin) solid var(--color-border);">
      <Layout>
        <LayoutHeader>画库</LayoutHeader>
        <Layout>
          <LayoutSider>筛选</LayoutSider>
          <LayoutContent>内容</LayoutContent>
        </Layout>
        <LayoutFooter>页脚</LayoutFooter>
      </Layout>
    </div>
  </section>

  <section>
    <h2>Dropdown / Tooltip / Popover / Popconfirm / Menu / Modal / Drawer</h2>
    <p>浮层五连：锚点面板 + 模态层；Tooltip 悬停或聚焦</p>
    <div class="row">
      <Dropdown
        items={[
          { key: "share", label: "分享" },
          { key: "rename", label: "重命名" },
          { key: "del", label: "删除", danger: true },
        ]}
      >
        {#snippet trigger(open, toggle)}
          <Button aria-expanded={open} onclick={toggle}>更多操作</Button>
        {/snippet}
      </Dropdown>
      <Tooltip title="装裱术语：以薄纸托画心">
        {#snippet children(triggerArgs)}
          <Button variant="ghost" {...triggerArgs}>悬停提示</Button>
        {/snippet}
      </Tooltip>
      <Popover trigger={popoverTrigger} title="装裱说明" content="以宋锦包边，四角加护。" />
      <Popconfirm trigger={popconfirmTrigger} title="确定删除？" description="删除后不可恢复。" danger onConfirm={() => undefined} />
      <Button onclick={() => (modal = true)}>打开对话框</Button>
      <Button onclick={() => (drawer = true)}>打开侧栏</Button>
    </div>
    <Modal open={modal} title="题跋考证" confirm onCancel={() => (modal = false)} onOk={() => (modal = false)}>
      <Paragraph>此卷经明人重裱，原签已失。</Paragraph>
    </Modal>
    <Drawer open={drawer} title="画卷清单" onClose={() => (drawer = false)}>
      <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>
    </Drawer>
  </section>

  <section>
    <h2>Upload / Form</h2>
    <p>拖拽区虚线；提交校验 + 滚动到首个错误</p>
    <Upload hint="或拖拽文件到此处" multiple onPick={() => undefined} />
    <div class="play-mt" style="max-width: 420px;">
      <Form
        validate={(v): Record<string, string> => (v.title ? {} : { title: "请填写题名" })}
        onSubmit={() => undefined}
      >
        <FormGroup title="画卷登记">
          <Input label="题名" id="play-title" name="title" required />
          <InputNumber label="年代" id="play-year" name="year" />
        </FormGroup>
        <Button variant="primary" type="submit">提交</Button>
      </Form>
    </div>
  </section>

  <section>
    <h2>Toast / Notification / Progress / Skeleton</h2>
    <p>轻反馈不遮挡；进度三态；骨架呼吸</p>
    <div class="row">
      <Button onclick={() => (toast = true)}>显示提示</Button>
      <Notification defaultOpen title="画卷已生成" content="点击查看详情。" />
    </div>
    {#if toast}
      <Toast defaultOpen content="已保存到草稿箱" onOpenChange={(open) => (toast = open)} />
    {/if}
    <div style="display: grid; gap: var(--space-md); max-width: 360px;">
      <Progress percent={62} showValue />
      <Progress percent={100} stage="已完成" />
      <Progress indeterminate label="上传中" />
      <Progress type="circle" percent={62} />
    </div>
    <Skeleton lines={3} avatar label="加载中" />
  </section>

  <section>
    <h2>Calendar / DatePicker / Tree / TreeSelect / Cascader / Transfer / Table</h2>
    <p>复杂控件族；Table 含排序 / 树数据 / 列设置持久化</p>
    <div class="row" style="align-items: flex-start; flex-wrap: wrap;">
      <Calendar defaultValue="2026-01-15" events={["2026-01-20"]} />
      <DatePicker defaultValue="2026-01-15" />
      <Tree data={treeData} defaultExpandedKeys={["song"]} checkable defaultCheckedKeys={["fan"]} />
    </div>
    <div class="row">
      <TreeSelect data={treeData} defaultValue="fan" />
      <Cascader options={cascaderOptions} />
      <Transfer data={transferData} defaultTargetKeys={["mo"]} />
    </div>
    <Table columns={tableColumns} data={tableData} selectable defaultSelectedKeys={["r1a"]} settingsKey="play-table" size="md" />
  </section>

  <section>
    <h2>Anchor / Carousel / Image / TimePicker</h2>
    <p>目录联动高亮；轮播 5s 自动播放可暂停；图片固定比例 + 失败重试 + 预览</p>
    <div class="row" style="align-items: flex-start; flex-wrap: wrap;">
      <Anchor ariaLabel="画卷目录" items={anchorItems} />
      <div style="display: grid; gap: var(--space-lg); min-width: 240px;">
        <div id="play-anchor-a" style="padding: var(--space-sm); border: 1px solid var(--color-border);">题跋：行书十二行</div>
        <div id="play-anchor-b" style="padding: var(--space-sm); border: 1px solid var(--color-border);">鉴藏：项元汴诸印</div>
        <div id="play-anchor-c" style="padding: var(--space-sm); border: 1px solid var(--color-border);">著录：《石渠宝笈》</div>
      </div>
      <TimePicker defaultValue="09:30" />
    </div>
    <div class="row" style="align-items: flex-start; flex-wrap: wrap;">
      <div style="width: 320px;">
        <Carousel ariaLabel="馆藏轮播" slides={[slide1, slide2, slide3]} />
      </div>
      <div style="width: 240px;">
        <Image src="https://dummyimage.com/640x360/43554A/FBF8F0&text=AxImage" alt="青瓷碗示例图" />
      </div>
      <div style="width: 240px;">
        <Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />
      </div>
    </div>
  </section>

  <section>
    <h2>BackTop / FloatButton / Banner</h2>
    <p>滚动 > 400px 出现；悬浮按钮 BackTop 上方 56；横幅可关闭并持久化</p>
    <div style="display: grid; gap: var(--space-sm); max-width: 720px;">
      <Banner closable storageKey="play-maintenance">馆藏系统将于本周日 02:00–04:00 停机维护。</Banner>
      <Banner variant="success" action={bannerAction}>新增三卷宋画高清影像已上线。</Banner>
      <Banner variant="danger" urgent>网络异常，部分影像暂时无法加载。</Banner>
    </div>
    <div class="row">
      <span style="color: var(--color-text-muted); font-size: var(--text-sm);">
        右下角悬浮：BackTop（滚动后出现）+ FloatButtonGroup（主操作 + dot 次操作）
      </span>
    </div>
    <BackTop />
    <FloatButtonGroup>
      <FloatButton ariaLabel="新建画卷" onclick={() => undefined}>
        <Icon name="plus" />
      </FloatButton>
      <FloatButton ariaLabel="消息通知" dot onclick={() => undefined}>
        <Icon name="edit" />
      </FloatButton>
    </FloatButtonGroup>
  </section>
</div>

<style>
  .play-mt {
    margin-top: var(--space-md);
  }
</style>
