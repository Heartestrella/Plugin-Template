# Security Policy

## 报告漏洞

请不要在公开 issue 里贴可利用细节。通过主仓库的私密安全报告或邮件联系维护者。

## 插件安全模型

- 插件是 ES module，在 Web Worker 中执行，不能直接操作 DOM。
- 网络、存储、companion、Wallpaper Engine 数据都必须经过 `ctx` 宿主 API。
- `plugin.manifest.json` 声明权限；未声明的调用会被宿主拒绝。
- 主仓库注册表固定到插件仓库的 commit SHA，不跟随分支。
- 主仓库 CI 会重新拉取该 commit 并运行结构检查、后门扫描和禁网契约测试。

## 已知限制

- Worker 不是浏览器级沙箱；插件仍可能通过浏览器漏洞或未收敛的 API 逃逸。
- 静态扫描无法覆盖所有混淆/逻辑后门。
- jsDelivr 是第三方 CDN；主仓库不托管插件代码。
- 插件可以读取同一页面同源资源；不要安装来源不明的插件。

## 维护者清单

- 检查权限变化是否与功能匹配。
- 检查 `cors` 是否只包含必要域名。
- 检查是否新增 `companion` / `weapi` 高危操作。
- 检查是否混入凭据、遥测、远程配置或动态加载。
- 对 `official: false` 插件保持同等审查标准。
