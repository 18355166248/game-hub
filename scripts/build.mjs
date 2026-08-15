#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const packageOnly = process.argv.includes("--package-only");
const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
const only = onlyArg?.slice("--only=".length);
const games = JSON.parse(readFileSync(join(root, "games.config.json"), "utf8"));
const selected = only ? games.filter((game) => game.id === only) : games;

if (selected.length === 0) throw new Error(`没有找到游戏：${only}`);
if (resolve(dist).split(sep).at(-1) !== "dist") throw new Error("拒绝清理非 dist 目录");

function run(command, cwd) {
  console.log(`\n[build] ${relative(root, cwd)}$ ${command}`);
  const result = spawnSync(command, { cwd, shell: true, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`构建失败（exit ${result.status}）：${command}`);
}

function walkFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walkFiles(path) : [path];
  });
}

function normalizeSubpathAssets(gameRoot) {
  for (const file of walkFiles(gameRoot).filter((path) => /\.(?:html|js|css)$/i.test(path))) {
    const source = readFileSync(file, "utf8");
    // CSS 位于 assets 目录内，字体应相对当前 CSS 寻址；HTML/JS 则相对游戏入口寻址。
    const normalized = file.endsWith(".css")
      ? source.replace(/url\((['"]?)\/assets\//g, "url($1")
      : source
        .replaceAll('"/assets/', '"./assets/')
        .replaceAll("'/assets/", "'./assets/")
        .replaceAll("`/assets/", "`./assets/");
    if (normalized !== source) writeFileSync(file, normalized);
  }
}

function validatePackage(gameRoot, game) {
  const index = join(gameRoot, "index.html");
  if (!existsSync(index)) throw new Error(`${game.id} 产物缺少 index.html`);
  if (statSync(index).size < 100) throw new Error(`${game.id} 的 index.html 异常为空`);

  // 所有游戏都部署在子目录；根路径资源会串到大厅域名根目录并造成 404。
  const offenders = walkFiles(gameRoot)
    .filter((file) => /\.(?:html|css|js)$/i.test(file))
    .filter((file) => /(?:src|href)=["']\/(?!\/)|url\(["']?\/(?!\/)|["'`]\/assets\//.test(readFileSync(file, "utf8")));
  if (offenders.length > 0) {
    throw new Error(`${game.id} 仍包含根路径资源：\n${offenders.map((file) => `  - ${relative(gameRoot, file)}`).join("\n")}`);
  }
}

// 本地预览可能恰好在读取旧产物；macOS 此时会短暂返回 ENOTEMPTY，限定重试后再继续打包。
rmSync(dist, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
mkdirSync(join(dist, "games"), { recursive: true });
cpSync(join(root, "src"), dist, { recursive: true });

for (const game of selected) {
  const source = resolve(root, game.source);
  if (!existsSync(source)) throw new Error(`${game.id} 源项目不存在：${source}`);
  if (!packageOnly) run(game.buildCommand, source);

  const output = resolve(source, game.output);
  if (!existsSync(output)) throw new Error(`${game.id} 构建产物不存在：${output}`);
  const target = join(dist, "games", game.id);
  cpSync(output, target, { recursive: true });
  normalizeSubpathAssets(target);
  validatePackage(target, game);
  console.log(`[package] ${game.id} -> ${relative(root, target)}`);
}

const publishedGames = selected.map(({ id, title, eyebrow, description, theme }) => ({
  id, title, eyebrow, description, theme,
}));
const builtAt = new Date().toISOString();
writeFileSync(join(dist, "games.json"), `${JSON.stringify({ builtAt, games: publishedGames }, null, 2)}\n`);
writeFileSync(join(dist, "version.json"), `${JSON.stringify({ builtAt, games: publishedGames.map((game) => game.id) }, null, 2)}\n`);

console.log(`\n✅ 游戏大厅发布包已生成：${dist}`);
