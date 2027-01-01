<script lang="ts">
  import Demo from "../blocks/Demo.svelte";
  import { Slider } from "../../src/index";

  const code1 = `<Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />`;
</script>

<Demo title="带刻度" {code1} block>
  <div style="width: 280px">
    <Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />
  </div>
</Demo>
