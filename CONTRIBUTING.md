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
- 新增权限必须在 PR 描述里解释用途；`cors: ["*"]`、`apis: ["*"]`、`companion: ["*"]`、
  `weapi: ["*"]` 会被维护者重点审查。
- 不要提交 Token、Cookie、私钥、个人数据或任何凭据。
- 不要引入 runtime dependencies；插件必须是自包含 ES module。

## 发布到主仓库

见 README 的“发布”章节。主仓库只接受 `plugins.json` 的单条新增/更新。
