<script setup lang="ts">
/** 属性表（参数 / 说明 / 类型 / 默认值） */
import type { PropRow } from "../types";

defineProps<{ rows: PropRow[] }>();
</script>

<template>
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
        <tr v-for="row in rows" :key="row.name">
          <td>
            <code>{{ row.name }}</code>
            <span v-if="row.required" class="doc-required" title="必填">*</span>
          </td>
          <td>{{ row.description }}</td>
          <td><code>{{ row.type }}</code></td>
          <td>
            <code v-if="row.default">{{ row.default }}</code>
            <template v-else>—</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
