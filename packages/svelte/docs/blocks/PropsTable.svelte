<script lang="ts">
  import type { PropRow } from "../types";

  /** 属性表（参数 / 说明 / 类型 / 默认值） */
  let { rows }: { rows: PropRow[] } = $props();
</script>

<div class="doc-table-wrap">
  <table class="doc-table">
    <thead>
      <tr>
        <th>参数</th>
        <th>说明</th>
        <th>类型</th>
        <th>默认值</th>
      </tr>
    </thead>
    <tbody>
      {#each rows as row (row.name)}
        <tr>
          <td>
            <code>{row.name}</code>
            {#if row.required}<span class="doc-required" title="必填">*</span>{/if}
          </td>
          <td>{row.description}</td>
          <td><code>{row.type}</code></td>
          <td>{#if row.default}<code>{row.default}</code>{:else}—{/if}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
