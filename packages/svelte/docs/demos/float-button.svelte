<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { FloatButton, FloatButtonGroup, Icon } from "../../src/index";

  const code1 = `<FloatButtonGroup>\n  <FloatButton ariaLabel="新建画卷" onClick={() => {}}>\n    <Icon name="plus" />\n  </FloatButton>\n  <FloatButton ariaLabel="消息通知" dot onClick={() => {}}>\n    <Icon name="edit" />\n  </FloatButton>\n</FloatButtonGroup>`;
</script>

<Demo title="按钮与分组" description="ariaLabel 必填（悬浮按钮没有可见文字）；dot 显示 8px danger 圆点徽标。" {code1}>
  <div class="doc-floatbox">
    <span style="color: var(--color-text-muted); font-size: var(--text-sm)">悬浮按钮组（画布右下）</span>
    <FloatButtonGroup>
      <FloatButton ariaLabel="新建画卷" onClick={() => undefined}>
        <Icon name="plus" />
      </FloatButton>
      <FloatButton ariaLabel="消息通知" dot onClick={() => undefined}>
        <Icon name="edit" />
      </FloatButton>
    </FloatButtonGroup>
  </div>
</Demo>
