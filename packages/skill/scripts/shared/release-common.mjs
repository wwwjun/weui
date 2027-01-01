// release-common.mjs — 发布流程共享内核（零依赖）
//
// 解决的核心问题：三库 package.json 依赖 @weui-skill/core / @weui-skill/styles
// 用 file:../WeUI-core 协议（本地开发用）。npm 发布的 tarball 里 file: 相对路径
// 对消费者无效，必须在 prepack 阶段改写为 ^当前源仓库版本，postpack 再还原。
//
// 用法（各仓库 package.json）：
//   "prepack":  "node scripts/release.mjs pack-rewrite"
//   "postpack": "node scripts/release.mjs pack-restore"
// 其中 scripts/release.mjs 为薄壳，引用本内核的 runCli(argv, pkgRoot)。
//
// 机制：prepack 把改写备份写入 <pkgRoot>/.release-file-deps.json（npm 不打包
// 点开头文件），postpack 读备份还原 package.json 并删除备份文件。

import fs from 'node:fs';
import path from 'node:path';

const BACKUP_FILE = '.release-file-deps.json';
const FILE_DEP_RE = /^file:(\.\.[/\\].+)$/;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function depFieldsOf(pkg) {
  const fields = [];
  for (const key of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    if (pkg[key] && typeof pkg[key] === 'object') fields.push([key, pkg[key]]);
  }
  return fields;
}

// 扫描 package.json 中的 file: 依赖，返回替换计划。
// [{ dep, from, to, targetPkg, targetVersion, installedVersion }]
export function fileDepPlan(pkgRoot) {
  const pkg = readJson(path.join(pkgRoot, 'package.json'));
  const plan = [];
  for (const [, deps] of depFieldsOf(pkg)) {
    for (const [dep, spec] of Object.entries(deps)) {
      const m = FILE_DEP_RE.exec(spec);
      if (!m) continue;
      const targetRoot = path.resolve(pkgRoot, m[1]);
      const targetPkgPath = path.join(targetRoot, 'package.json');
      if (!fs.existsSync(targetPkgPath)) {
        plan.push({ dep, from: spec, to: null, targetPkgPath, error: '源仓库 package.json 不存在' });
        continue;
      }
      const targetVersion = readJson(targetPkgPath).version;
      let installedVersion = null;
      const installedPkgPath = path.join(pkgRoot, 'node_modules', dep, 'package.json');
      if (fs.existsSync(installedPkgPath)) installedVersion = readJson(installedPkgPath).version;
      plan.push({ dep, from: spec, to: `^${targetVersion}`, targetPkgPath, targetVersion, installedVersion });
    }
  }
  return plan;
}

// prepack：把 file: 依赖改写为 ^x.y.z，备份原值。
export function rewriteForPack(pkgRoot) {
  const backupPath = path.join(pkgRoot, BACKUP_FILE);
  if (fs.existsSync(backupPath)) {
    console.error(`[release] ${BACKUP_FILE} 已存在（上次 postpack 未执行？）。请先还原：node scripts/release.mjs pack-restore`);
    process.exitCode = 1;
    return;
  }
  const plan = fileDepPlan(pkgRoot);
  const pkgPath = path.join(pkgRoot, 'package.json');
  const pkg = readJson(pkgPath);
  const backup = {};
  for (const item of plan) {
    if (item.error) {
      console.error(`[release] 依赖 ${item.dep}: ${item.error}`);
      process.exitCode = 1;
      return;
    }
    if (item.installedVersion && item.installedVersion !== item.targetVersion) {
      console.warn(`[release] 警告: ${item.dep} node_modules 安装版本 ${item.installedVersion} ≠ 源仓库版本 ${item.targetVersion}，建议先在源仓库执行 npm run build && npm install`);
    }
    for (const [, deps] of depFieldsOf(pkg)) {
      if (deps[item.dep] === item.from) {
        backup[item.dep] = item.from;
        deps[item.dep] = item.to;
      }
    }
    console.log(`[release] ${item.dep}: ${item.from} -> ${item.to}`);
  }
  if (Object.keys(backup).length === 0) {
    console.log('[release] 无 file: 依赖，无需改写');
    return;
  }
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2) + '\n');
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

// postpack：从备份还原 package.json 并删除备份文件。
export function restoreAfterPack(pkgRoot) {
  const backupPath = path.join(pkgRoot, BACKUP_FILE);
  if (!fs.existsSync(backupPath)) return; // prepack 未改写（无 file: 依赖）
  const backup = readJson(backupPath);
  const pkgPath = path.join(pkgRoot, 'package.json');
  const pkg = readJson(pkgPath);
  for (const [dep, spec] of Object.entries(backup)) {
    for (const [, deps] of depFieldsOf(pkg)) {
      if (dep in deps) deps[dep] = spec;
    }
  }
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  fs.unlinkSync(backupPath);
  console.log(`[release] 已还原 package.json 中的 file: 依赖（${Object.keys(backup).join(', ')}）`);
}

// 统一 CLI 入口，供各仓库薄壳 release.mjs 调用。
export function runCli(argv, pkgRoot) {
  const cmd = argv[2];
  if (cmd === 'pack-rewrite') rewriteForPack(pkgRoot);
  else if (cmd === 'pack-restore') restoreAfterPack(pkgRoot);
  else if (cmd === 'plan') {
    const plan = fileDepPlan(pkgRoot);
    console.log(plan.length ? plan : '无 file: 依赖');
  } else {
    console.error('用法: node scripts/release.mjs [pack-rewrite|pack-restore|plan]');
    process.exitCode = 1;
  }
}
