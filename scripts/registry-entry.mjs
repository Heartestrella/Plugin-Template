#!/usr/bin/env node
/*
 * 生成要提交到主仓库 plugins.json 的 repo-only 注册表条目。
 *
 * 首次收录流程：
 *   1. 改好 plugin.js + plugin.manifest.json
 *   2. git commit && git tag v0.1.0 && git push --tags
 *   3. npm run registry:entry
 *   4. 把输出的 { repo } 加到主仓库 static/plugins/plugins.json
 *
 * 以后发版只需要打新 tag；客户端读最新 tag，不需要再改 plugins.json。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const allowNoTag = args.includes('--allow-no-tag');
const writeIndex = args.indexOf('--write');

function git(...argv) {
  return execFileSync('git', argv, { cwd: root, encoding: 'utf8' }).trim();
}

function parseGitHubRepo(url) {
  const text = String(url || '').trim();
  const ssh = text.match(/^git@github\.com:([^/]+)\/(.+?)(?:\.git)?$/i);
  if (ssh) return `${ssh[1]}/${ssh[2].replace(/\.git$/i, '')}`;
  const https = text.match(/^https?:\/\/github\.com\/([^/]+)\/(.+?)(?:\.git)?$/i);
  if (https) return `${https[1]}/${https[2].replace(/\.git$/i, '')}`;
  const sshUrl = text.match(/^ssh:\/\/git@github\.com\/([^/]+)\/(.+?)(?:\.git)?$/i);
  if (sshUrl) return `${sshUrl[1]}/${sshUrl[2].replace(/\.git$/i, '')}`;
  return '';
}

const manifestPath = path.join(root, 'plugin.manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entryPath = path.join(root, manifest.entry || 'plugin.js');
if (!fs.existsSync(entryPath)) {
  console.error(`入口文件不存在：${manifest.entry}`);
  process.exit(1);
}

if (manifest.id === 'example') {
  console.error('manifest.id 还是模板默认值 example，请先改成你的插件 id。');
  process.exit(1);
}
if (manifest.author === 'your-github-name') {
  console.error('manifest.author 还是模板默认值，请先改成你的 GitHub 用户名。');
  process.exit(1);
}

let repo = '';
try {
  repo = parseGitHubRepo(git('remote', 'get-url', 'origin'));
} catch (err) {
  console.error(`读取 git remote 失败：${err.message}`);
  process.exit(1);
}
if (!repo) {
  console.error('origin 不是 GitHub 仓库；请先 git remote add origin git@github.com:owner/repo.git');
  process.exit(1);
}

const dirty = git('status', '--porcelain');
if (dirty) {
  console.error('工作区不干净，请先提交所有改动：\n' + dirty);
  process.exit(1);
}

const commit = git('rev-parse', 'HEAD');
if (!/^[0-9a-f]{40}$/i.test(commit)) {
  console.error(`无效 commit：${commit}`);
  process.exit(1);
}

const tag = `v${manifest.version}`;
let ref = tag;
if (!allowNoTag) {
  const tags = git('tag', '--points-at', 'HEAD').split('\n').filter(Boolean);
  if (!tags.includes(tag)) {
    console.error(`当前 HEAD 没有 tag ${tag}。请先 git tag ${tag} && git push --tags，或加 --allow-no-tag 仅本地预览。`);
    process.exit(1);
  }
} else {
  const tags = git('tag', '--points-at', 'HEAD').split('\n').filter(Boolean);
  ref = tags.includes(tag) ? tag : '';
}

// repo-only 条目：版本、权限、名称都由插件仓库最新 tag 的 manifest 决定。
// 只有入口不在仓库根目录时才需要写 entry/path。
const entry = {
  source: 'repo',
  repo,
  ...(manifest.entry && manifest.entry !== 'plugin.js' ? { entry: manifest.entry } : {}),
};

const json = JSON.stringify(entry, null, 2);
console.log(json);
console.log('\n把上面这一条加到主仓库 static/plugins/plugins.json 的 plugins 数组里，然后提 PR。');
console.log('以后发版只需 git tag vX.Y.Z && git push --tags，不需要再改 plugins.json。');

if (writeIndex >= 0) {
  const file = args[writeIndex + 1];
  if (!file) {
    console.error('--write 后面需要文件名');
    process.exit(1);
  }
  fs.writeFileSync(path.resolve(root, file), json + '\n', 'utf8');
  console.log(`已写入 ${file}`);
}
