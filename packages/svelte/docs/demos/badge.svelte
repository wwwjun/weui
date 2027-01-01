<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Badge, Button } from "../../src/index";

  const code1 = `<Badge count={5} overflow={99}><Button size="sm">消息</Button></Badge>\n<Badge dot dotLabel="有新内容"><Button size="sm">更新</Button></Badge>\n<Badge count={128}><Button size="sm">待办</Button></Badge>`;
</script>

<Demo title="计数与圆点" {code1}>
  <Badge count={5} overflow={99}><Button size="sm">消息</Button></Badge>
  <Badge dot dotLabel="有新内容"><Button size="sm">更新</Button></Badge>
  <Badge count={128}><Button size="sm">待办</Button></Badge>
</Demo>
