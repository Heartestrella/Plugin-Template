# 贡献指南

## 开发

```bash
npm run check
npm run security:scan
npm test
```

## 提交 PR

- 一个 PR 只做一件事：新增插件、更新插件或修 bug。
- 更新插件必须升 `manifest.version`，并打 `v<version>` tag。
- 新增权限必须在 PR 描述里解释用途；`cors: ["*"]`、`apis: ["*"]`、`companion: ["*"]`
  和声明 `sidecar` 都会被维护者重点审查。
- 新插件不要声明旧版 `weapi`；需要 Native Host 能力时在 `companion` 数组里声明实际用到的 op。
- 发布前把 `README.md` 改成插件自己的说明文档；Ohmydesk 会在安装确认框和插件设置页渲染它。
- 不要提交 Token、Cookie、私钥、个人数据或任何凭据。
- 不要引入 runtime dependencies；插件必须是自包含 ES module。

## 发布到主仓库

见 README 的“首次收录”章节。主仓库只接受 `plugins.json` 的单条新增/删除，条目只登记仓库地址。
