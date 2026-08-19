# CODEX_START_PROMPT.md

把本文件和仓库根目录的 `AGENTS.md`、`docs/IMPLEMENTATION_SPEC.md` 一起交给 Codex。

---

请实现这个项目。

开始编码前：

1. 完整阅读 `AGENTS.md`。
2. 完整阅读 `docs/IMPLEMENTATION_SPEC.md`。
3. 检查当前仓库状态和已有文件。
4. 根据规格建立一个简短的实现 checklist。
5. 然后直接开始实现，不要只给方案。

实现原则：

- 这是一个部署到 GitHub Pages 的纯前端项目。
- 使用 React + TypeScript + Vite。
- 优先使用 `@sabaki/sgf`、`@sabaki/go-board` 和 `gifenc`。
- SGF 文件只在浏览器本地处理。
- 网页预览和 GIF 导出必须共用 Canvas renderer。
- 不允许引入后端。
- 不允许为了主题从第三方 URL 热加载图片。
- 主题第一版优先程序化绘制。
- 先完成正确性，再优化视觉。

请按 `AGENTS.md` 的 Milestone 顺序推进，但不需要每个 milestone 都停下来等待我确认。

每完成一个 milestone：

- 运行测试；
- 运行 TypeScript 检查；
- 运行生产构建；
- 修复错误后再继续。

如果某个第三方依赖的 API 与规格预期不同：

- 先阅读该依赖当前安装版本的 README / types / source；
- 在不破坏整体架构的情况下调整；
- 在 README 或代码注释中记录关键差异；
- 不要因为一个库不匹配就把整个项目改成服务端方案。

优先完成以下垂直链路：

```text
导入 SGF
→ 解析
→ 得到每手局面
→ Canvas 显示
→ 前后浏览
→ GIF 导出
```

这条链路工作后，再完善：

```text
variations
themes
move numbers
export settings
responsive UI
GitHub Pages
```

必须建立 SGF fixture 和自动测试，尤其测试：

- capture
- pass
- handicap/setup stones
- variations
- move number cleanup after capture
- coordinate conversion
- GIF frame delay plan

不要使用 mock 数据代替真正的 SGF 解析完成最终功能。

最终完成时，请：

1. 运行并报告 `npm test` 结果。
2. 运行并报告 TypeScript 检查结果。
3. 运行并报告 `npm run build` 结果。
4. 总结已实现功能。
5. 列出仍存在的限制。
6. 给出 GitHub Pages 启用步骤。
7. 不要声称未实际测试的功能已经验证通过。
