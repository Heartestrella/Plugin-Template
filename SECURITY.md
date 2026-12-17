# Security Policy

## 报告漏洞

请不要在公开 issue 里贴可利用细节。通过主仓库的私密安全报告或邮件联系维护者。

## 插件安全模型

- 插件是 ES module，在 Web Worker 中执行，不能直接操作 DOM。
- 网络、存储和 Native Host 能力都必须经过 `ctx` 宿主 API，并按 `plugin.manifest.json` 声明权限。
- 未声明的调用会被宿主拒绝；`cors: ["*"]`、`apis: ["*"]`、`companion: ["*"]` 和 `sidecar` 会被判定为高危。
- 新插件不应声明旧版 `weapi` 字段；Ohmydesk 外部插件校验会拒绝非空 `weapi`。
- 客户端按插件仓库最新稳定 `vX.Y.Z` tag 解析 manifest，并把安装地址固定到该 tag。
- 首次收录时主仓库 CI 会拉取该 tag 并运行结构检查、后门扫描和 Docker 禁网契约测试。
- 声明 `sidecar` 时，Python 脚本以当前用户权限运行，不受 Worker 断网沙箱限制。

## 已知限制

- Worker 不是浏览器级沙箱；插件仍可能通过浏览器漏洞或未收敛的 API 逃逸。
- 静态扫描无法覆盖所有混淆/逻辑后门。
- Python sidecar 不是沙箱；宿主只提供进程隔离、路径校验和超时回收，不能防止恶意脚本。
- jsDelivr 是第三方 CDN；主仓库不托管插件代码。
- 插件可以读取同一页面同源资源；不要安装来源不明的插件。

## 维护者清单

- 检查权限变化是否与功能匹配。
- 检查 `cors` 是否只包含必要域名。
- 检查是否新增 `companion` 高危操作、`sidecar` 入口或旧版 `weapi` 字段。
- 检查是否混入凭据、遥测、远程配置或动态加载。
- 检查 `README.md` 是否只是说明文档，不包含脚本或误导性安装指令。
