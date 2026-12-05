# Wallpaper Mypage 插件模板

这是 [Wallpaper Mypage](https://github.com/Heartestrella/Wallpaper-mypage) 的标准插件仓库模板。
一个插件一个仓库；主仓库只维护 `static/plugins/plugins.json` 注册表，指向各插件仓库的
固定 commit。用户安装时从 jsDelivr 拉取，不经过主仓库打包。

> 插件运行在 Wallpaper Engine 的 CEF Web Worker 里，不能操作 DOM，不能直接 `fetch`。
> 所有网络、存储、companion、Wallpaper Engine 数据都通过 `ctx` 宿主 API。

## 1. 用这个模板

1. 点击 GitHub 的 **Use this template**，创建你自己的插件仓库（必须公开）。
2. 改 `plugin.js` 和 `plugin.manifest.json`：
   - `id`：kebab-case，全注册表唯一，例如 `my-clock`
   - `name` / `version` / `author` / `description` / `tags`
   - `entry` 保持 `plugin.js`
3. 改 `package.json` 的 `version`，与 manifest 一致。
4. 本地跑：

```bash
npm run check          # 结构、manifest、设置项
npm run security:scan  # 后门 / 危险 API 静态扫描
npm test               # 禁网 mock 下的运行时契约测试
```

模板本身没有 runtime 依赖；插件必须是一个自包含的 ES module。

## 2. 能力声明

`plugin.manifest.json` 是权限的唯一来源。未声明的能力会在运行时被宿主拒绝。

```json
{
  "cors": ["https://api.example.com"],
  "apis": ["http"],
  "companion": [],
  "weapi": []
}
```

| 字段 | 作用 |
| --- | --- |
| `cors` | `ctx.fetchJson` / `ctx.fetchText` 允许访问的 origin；`"*"` 高危 |
| `apis` | `http`、`storage`、`media`、`openExternal`、`clipboard`、`notify` |
| `companion` | 允许调用的本机 companion 操作，例如 `lyrics`、`convert`、`http` |
| `weapi` | 允许读取的 Wallpaper Engine 数据，例如 `fps`、`media`、`props` |

详细协议见主仓库 [`docs/PLUGIN-SPEC.md`](https://github.com/Heartestrella/Wallpaper-mypage/blob/main/docs/PLUGIN-SPEC.md)。

## 3. 发布

```bash
git add -A
git commit -m "feat: my plugin v0.1.0"
git tag v0.1.0
git push origin main --tags

npm run registry:entry
```

最后一条命令会输出一条 JSON，类似：

```json
{
  "id": "my-clock",
  "source": "repo",
  "repo": "your-name/wallpaper-plugin-my-clock",
  "ref": "v0.1.0",
  "commit": "0123456789abcdef0123456789abcdef01234567",
  "sha256": "…",
  "path": "",
  "entry": "plugin.js",
  "manifest": "plugin.manifest.json",
  "name": "我的时钟",
  "version": "0.1.0",
  "author": "your-name",
  "official": false,
  "permissions": { "cors": [], "apis": [], "companion": [], "weapi": [], "risk": "low" },
  "tags": ["工具"]
}
```

把这一条加到主仓库 `static/plugins/plugins.json` 的 `plugins` 数组里，然后提 PR。
PR 只允许新增/更新一条插件记录，CI 会：

1. 检查 diff 只动 `plugins.json`，且只增/改一条；
2. 检查 `repo` 是公开 GitHub 仓库、`commit` 存在；
3. 拉取该 commit 的源码，校验 manifest 与注册表元数据一致；
4. 跑本仓库同款结构检查、后门扫描、禁网契约测试；
5. 输出权限与风险摘要，并请求 Copilot code review。

合并后注册表固定到这个 commit；以后你更新插件，需要发新 tag、生成新条目、再提一次 PR。

## 4. 更新与删除

- **更新**：改代码 → 升 `version` → `git tag vX.Y.Z` → push → `npm run registry:entry` →
  用新条目替换 `plugins.json` 里同 `id` 的旧条目 → PR。
- **权限扩大**：CI 会对比旧条目。新增 `cors` / `apis` / `companion` / `weapi` 需要维护者
  加 `allow-permission-expansion` 标签才会通过。
- **删除**：单独 PR 删除该条，维护者加 `allow-remove` 标签。

## 5. 安全边界

- CI 是确定性检查，不是沙箱；它不能证明插件绝对安全。
- `security-scan.mjs` 覆盖常见后门模式，但会被高级混淆绕过；CodeQL、Copilot review
  和维护者人工审查是补充，不是替代。
- 插件在 Worker 里执行，但 Worker 不是网络安全边界；不要安装来源不明的插件。
- 插件仓库必须公开（jsDelivr 只能拉公开仓库）。

## 6. 目录

```
plugin.js                 # 插件入口，export default { run(ctx) }
plugin.manifest.json      # 权限与元数据（唯一来源）
scripts/check.mjs         # 结构检查
scripts/security-scan.mjs # 后门/危险 API 扫描
scripts/contract-test.mjs # 禁网 mock 契约测试
scripts/registry-entry.mjs# 生成 plugins.json 条目
.github/workflows/ci.yml  # 测试 + CodeQL
.github/workflows/copilot-review.yml # 请求 Copilot review
```

## License

MIT
