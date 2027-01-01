# Changesets

本目录管理 monorepo 的版本与发布说明。

- `@weui-skill/core`、`@weui-skill/styles`、`@weui-skill/react`、`@weui-skill/vue`、`@weui-skill/svelte` 在 `config.json` 的 `fixed` 组内，版本号始终保持一致（同升同降）。
- `weui-skill`（设计规范技能包）独立演进，不进入 fixed 组。
- 日常改动：`npm run changeset` 生成变更说明；发版时在仓库根执行 `npm run version` 与 `npm run release`。
