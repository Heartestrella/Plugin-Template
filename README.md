# Ohmydesk 插件模板

这是 [Ohmydesk](https://github.com/Heartestrella/Ohmydesk) 的标准第三方插件仓库模板。
一个插件一个仓库；主仓库只维护 `static/plugins/plugins.json` 注册表，外部插件条目只登记仓库地址。
客户端读取插件仓库最新稳定 `vX.Y.Z` tag 的 manifest，并把安装地址固定到该 tag。

> 插件是 Ohmydesk 的同源 ES module，默认在 Web Worker 中执行，不能操作 DOM，也不能直接 `fetch`。
> 网络、存储和 Native Host 能力都通过 `ctx` 宿主 API 提供。

## 1. 用这个模板

1. 点击 GitHub 的 **Use this template**，创建你自己的插件仓库（**必须公开**，否则客户端无法通过 jsDelivr 读取）。
2. 把本 `README.md` 改成你插件自己的说明文档。Ohmydesk 会自动探测仓库根目录的 `README.md`，
   在安装确认框和插件设置页的安全渲染区显示它；不存在则不显示说明区。
3. 改 `plugin.js` 和 `plugin.manifest.json`：
   - `id`：kebab-case，全注册表唯一，发布后不要改，例如 `my-clock`
   - `name` / `version` / `author` / `description` / `tags`
   - `entry` 保持 `./plugin.js`，或指向仓库内其他 `.js` 入口
4. 改 `package.json` 的 `version`，与 `plugin.manifest.json` 一致。
5. 本地跑：

```bash
npm run check          # 结构、manifest、设置项
npm run security:scan  # 后门 / 危险 API 静态扫描
npm test               # 禁网 mock 下的运行时契约测试
```

模板本身没有 runtime 依赖；插件必须是自包含的 ES module。

## 2. 能力声明

`plugin.manifest.json` 是权限的唯一来源。未声明的能力会在运行时被宿主拒绝；`plugin.js` 里
`export const manifest` 仅用于单文件分发兼容，字段必须与 sidecar manifest 保持一致。

```json
{
  "cors": ["https://api.example.com"],
  "apis": ["http", "storage"],
  "nativeHost": []
}
```

| 字段 | 作用 |
| --- | --- |
| `cors` | `ctx.fetchJson` / `ctx.fetchText` 允许访问的 origin；`"*"` 为高危 |
| `apis` | `http`、`storage`、`media`、`openExternal`、`clipboard`、`notify`、`*` |
| `nativeHost` | Native Host 能力声明，不代表外部进程。按实际用到的 op 声明，例如 `sysinfo`、`shortcuts`、`launch`、`lyrics`、`media`、`convert`、`http` |
| `sidecar` | 可选。声明自带的 Python sidecar：`{ "entry": "sidecar/main.py", "timeoutMs": 15000 }` |
| `settings` / `settingsHtml` | 插件设置面板声明；`settingsHtml` 会被宿主清洗，禁止脚本、iframe 和内联事件 |

`risk` 由权限计算：当前空权限模板为 `low`；加入 `http`、`storage` 等权限仍为 `low`，
声明 `openExternal` / `notify` / `clipboard` 或高风险 `nativeHost` op 时为 `medium`，
出现 `*` 通配权限或 `sidecar` 时为 `high`。修改权限后同步更新 `risk`，否则 `security:scan` 或主仓库 CI 会报错。

### Python sidecar（可选）

标准 API 覆盖不到的设备、文件或本地命令可以使用插件自带的 Python sidecar。sidecar 不是沙箱：
脚本以当前用户权限运行，manifest 一旦声明 `sidecar` 就会被判定为 `high` 风险并在安装时提示。

- 插件仓库必须是目录形式，`sidecar.entry` 必须是仓库内相对 `.py` 路径，拒绝绝对路径、`..` 和越界符号链接。
- 客户端安装/更新时会把固定 tag 的仓库压缩包下载并校验到本机插件缓存，再拉起 sidecar。
- 运行环境是内置 embeddable Python 3.12，没有 pip；纯 Python 依赖放到 `sidecar/vendor/` 并自行加入 `sys.path`。

完整协议见主仓库 [`docs/PLUGIN-SPEC.md`](https://github.com/Heartestrella/Ohmydesk/blob/main/docs/PLUGIN-SPEC.md)，
发布流程见 [`docs/PLUGIN-PUBLISHING.md`](https://github.com/Heartestrella/Ohmydesk/blob/main/docs/PLUGIN-PUBLISHING.md)。

## 3. 首次收录

首次发布前，维护者须在 Ohmydesk Trust Worker 管理员接口登记 manifest 的 `id` 和本仓库地址。仓库设置变量 `OHMYDESK_TRUST_URL` 与 `OHMYDESK_PLUGIN_ID`，并将 `.github/workflows/ohmydesk-plugin-trust.yml` 保留在默认分支。推送 `vX.Y.Z` tag 后，workflow 使用 GitHub Actions OIDC 请求签名，无需共享 Worker token。Worker 会核对 workflow 文件路径、仓库、tag 和 manifest id。

```bash
git add -A
git commit -m "feat: my plugin v0.1.0"
git tag v0.1.0
git push origin main --tags

npm run registry:entry
```

最后一条命令会输出一条 repo-only 注册表条目：

```json
{
  "source": "repo",
  "repo": "your-name/ohmydesk-plugin-my-clock"
}
```

把这一条加到主仓库 `static/plugins/plugins.json` 的 `plugins` 数组里，然后向
[Heartestrella/Ohmydesk](https://github.com/Heartestrella/Ohmydesk) 提 PR：

1. 检查 diff 只动 `static/plugins/plugins.json`，且只新增/删除一条；
2. 检查 `repo` 是公开 GitHub 仓库，并解析最新稳定 `vX.Y.Z` tag；
3. 检出该 tag，校验 `manifest.version` 与 tag 一致、`manifest.entry` 与条目一致；
4. 拒绝 `commit` / `sha256` / `version` / `permissions` 等漂移字段；
5. 跑 Ohmydesk 的结构检查、后门扫描和 Docker 禁网契约测试；
6. 输出权限与风险摘要，并请求 Copilot code review。

合并后注册表只记录仓库地址。**以后发版不需要再改 `plugins.json`。**

## 4. 更新与删除

- **更新**：改代码 → 升 `version` → `git tag vX.Y.Z` → `git push origin main --tags`。客户端打开插件页时会读
  `@latest` 对应的最新稳定 tag，发现新版本后显示“更新”；用户点更新、确认权限变化后才切换。
- **权限变化**：主仓库 CI 只在首次收录时审查；后续版本由插件仓库自己的 CI / CodeQL / Copilot review
  把关，客户端在更新确认框里展示新旧 manifest 的权限差异并要求确认。
- **删除**：向主仓库单独 PR 删除该 `repo` 条目，维护者加 `allow-remove` 标签。
- tag 必须是稳定的 `vX.Y.Z`；预发布 tag 不会被注册表 CI 或客户端选中。
- `README.md` 修改随新 tag 生效；客户端在安装确认框和插件设置页重新探测并渲染。

## 5. 安全边界

- CI 是确定性检查，不是沙箱；它不能证明插件绝对安全。
- 主仓库 CI 只在**首次收录**时审查最新 tag；后续版本不会再次经过主仓库 CI。
- 插件在 Worker 里执行，Worker 不是浏览器级安全边界；不要安装来源不明的插件。
- 声明 `sidecar` 的插件会运行仓库内的 Python 脚本，权限等同于当前用户；只接受你信任来源的插件。
- 建议插件仓库开启 tag protection / branch protection，避免 tag 被强推改写。
- `security-scan.mjs` 覆盖常见后门模式，但会被高级混淆绕过；CodeQL、Copilot review 和维护者人工审查是补充。
- 插件仓库必须公开（jsDelivr 只能拉公开仓库）；第三方 CDN 可用性不由主仓库保证。
- 不要向插件仓库提交 Token、Cookie、私钥或个人凭据。

## 6. 目录

```
plugin.js                 # 插件入口，export default { run(ctx) }
plugin.manifest.json      # 权限与元数据（唯一来源）
README.md                 # 插件说明，安装/设置页自动渲染；发布前替换为你的插件文档
scripts/check.mjs         # 结构检查
scripts/security-scan.mjs # 后门/危险 API 扫描（含 sidecar 校验）
scripts/contract-test.mjs # 禁网 mock 契约测试
scripts/registry-entry.mjs# 生成 plugins.json 条目
.github/workflows/ci.yml  # 测试 + CodeQL
.github/workflows/copilot-review.yml # 请求 Copilot review
sidecar/                  # 可选：Python sidecar 入口与依赖
```

## License

MIT
