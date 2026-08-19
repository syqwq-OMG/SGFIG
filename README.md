# SGFIG

SGFIG 是一个完全运行在浏览器中的 SGF 查看器和动画 GIF 导出器。棋谱读取、局面计算、Canvas 绘制和 GIF 编码全部在本地完成，不需要后端，也不会上传棋谱。

SGFIG is a SGF viewer and a animated GIF exporter running completely in browser. Reading sgf, calculating positions, rendering canvas and gif encoding are all finished locally, no need for backends and will neither uploading your game to somewhere else.

## 功能

- 导入或拖放 `.sgf`，支持 9、13、19 路棋盘和一个文件中的多局棋
- 正确重放提子、停着、让子、`AB` / `AW` / `AE`，并浏览变化分支
- 键盘、滑杆、逐手与自动播放导航
- 9 种程序化棋盘主题、7 种棋子主题、坐标及手数显示
- 可选的确定性自然落子偏移，以及可调节的手数字号
- 英文或中数混合棋盘坐标，可图形化选择坐标边缘、字号和字重；连续可调的 0.1–3.0 秒预览速度
- 中文、English、日本語、한국어 四种界面语言
- 将主变化或当前变化逐帧导出 GIF，可设置时长、分辨率和循环

## 本地开发

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

质量检查：

```bash
npm test
npm run typecheck
npm run build
```

真实浏览器验收（首次运行需先安装 Chromium）：

```bash
npx playwright install chromium
npm run test:e2e
```

直接针对生产构建运行完整浏览器测试：

```bash
npm run test:e2e:preview
```

端到端测试包括本地 SGF 导入、键盘/按钮导航、GIF 下载，以及 320 手棋谱的 1024 × 1024 导出。

生产文件输出到 `dist/`。

## GitHub Pages

工作流会根据 `GITHUB_REPOSITORY` 自动生成 Vite 子路径，无需硬编码仓库名。推送到 `main` 后：

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 运行或等待 `Deploy to GitHub Pages` 工作流。

## 隐私

应用不包含网络上传或远程转换逻辑，不会将 SGF 保存到 localStorage。所有内置视觉效果均由 Canvas 程序化生成。

## 第三方许可

代码依赖及视觉资源说明见 [docs/THIRD_PARTY_ASSETS.md](docs/THIRD_PARTY_ASSETS.md)。
