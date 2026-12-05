## 这个插件做什么

<!-- 一句话说明；如果是更新，说明改了什么 -->

## 权限变化

<!-- 新增/删除了哪些 cors / apis / companion / weapi；没有就写“无” -->

## 验证

- [ ] `npm run check`
- [ ] `npm run security:scan`
- [ ] `npm test`
- [ ] 已在 Wallpaper Engine / companion 实机验证（如果涉及网络或 companion）
- [ ] 已更新 `plugin.manifest.json` 的 `version`，并打了 `v<version>` tag

## 安全

- [ ] 没有 `eval` / `new Function` / 动态远程 import
- [ ] 没有直接 `fetch` / DOM / localStorage / cookie
- [ ] 所有网络目标都已在 `manifest.cors` 声明
- [ ] 没有提交 Token、Cookie、私钥或任何凭据
