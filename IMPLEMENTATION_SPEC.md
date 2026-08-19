# SGF → GIF 围棋棋谱工具：实现规格

## 1. 产品目标

实现一个可以部署在 GitHub Pages 的纯前端网站。

用户导入本地 `.sgf` 围棋棋谱后，可以：

- 查看棋局基本信息；
- 浏览完整对局的任意一手；
- 在 SGF 存在变化图时切换分支；
- 更换棋盘和棋子风格；
- 决定是否显示坐标；
- 决定棋子上是否显示手数；
- 调整 GIF 每手停留时间；
- 调整首帧、末帧停留时间；
- 选择导出分辨率；
- 将主变化或当前选中的变化导出成完整 GIF；
- 直接在浏览器下载生成的 GIF。

整个过程完全发生在用户浏览器中，不上传 SGF，不需要后端。

---

## 2. 推荐技术方案

### 2.1 技术栈

```text
React + TypeScript + Vite
        │
        ├─ @sabaki/sgf       SGF parser
        ├─ @sabaki/go-board  围棋局面、落子、提子
        └─ gifenc            浏览器 GIF encoder
```

### 2.2 为什么采用纯前端

GitHub Pages 本身适合托管静态资源。

本项目的核心流程：

```text
读取 SGF 文本
→ 解析 game tree
→ 在浏览器中计算每一手后的局面
→ Canvas 绘制
→ Canvas ImageData 编码 GIF
→ Blob 下载
```

不需要服务器。

### 2.3 最关键的架构决定

**浏览器棋盘预览和 GIF 导出必须共用一套 Canvas Renderer。**

不要：

```text
React DOM 棋盘 → 网页预览

另一份 Canvas 代码 → GIF
```

应该：

```text
                ┌→ 页面 Canvas
GameSnapshot → renderBoard()
                └→ Offscreen Canvas → GIF
```

这样用户在网页中选中的：

- 棋盘主题
- 棋子主题
- 坐标
- 手数
- 最后一手标记

才能和最终 GIF 完全一致。

---

## 3. 外部依赖

### @sabaki/sgf

用途：解析 SGF 文本为树结构。

仓库：

https://github.com/SabakiHQ/sgf

注意：

浏览器端必须读取文件内容后调用 `parse(contents)`，不要调用只适用于 Node 文件系统的 `parseFile()`。

### @sabaki/go-board

用途：

- 表示棋盘；
- 落子；
- 提子；
- 劫相关局面处理；
- 获取棋盘数组。

仓库：

https://github.com/SabakiHQ/go-board

### gifenc

用途：将 Canvas 的 RGBA ImageData 编码为 GIF。

仓库：

https://github.com/mattdesl/gifenc

对围棋棋盘这种颜色相对稳定、图形结构清晰的内容，它比视频/照片型 GIF 编码需求更合适。

### Shudan / Sabaki

可以作为 UI、棋盘主题、棋子效果的参考。

https://github.com/SabakiHQ/Shudan
https://github.com/SabakiHQ/Sabaki

不要直接复制来源和许可证不明确的第三方主题图片。

---

## 4. 功能范围

## 4.1 SGF 导入

### 必须支持

- 点击按钮选择文件；
- 拖拽 `.sgf`；
- 文件名显示；
- 替换当前棋谱；
- 10 MB 默认大小限制；
- 本地解析。

导入区显示：

> 文件仅在浏览器本地处理，不会上传。

### SGF 信息

至少读取：

| 属性 | 含义 |
|---|---|
| `SZ` | 棋盘尺寸 |
| `PB` | 黑方 |
| `PW` | 白方 |
| `BR` | 黑方段位 |
| `WR` | 白方段位 |
| `KM` | 贴目 |
| `HA` | 让子 |
| `RU` | 规则 |
| `RE` | 结果 |
| `EV` | 赛事 |
| `DT` | 日期 |
| `GN` | 棋谱名称 |

---

## 4.2 SGF 棋局支持

必须正确处理：

- `B`
- `W`
- `AB`
- `AW`
- `AE`
- `SZ`
- Pass
- Handicap
- Variations
- 节点中没有落子的注释节点
- 一个文件中存在多个 GameTree

### Pass

例如：

```sgf
;B[]
```

必须记为一手棋，但棋盘局面不增加棋子。

### Setup stone

例如：

```sgf
AB[dd][pd]
AW[dp]
```

这些棋子不是普通对局落子，默认不要显示手数。

### 变化图

例如：

```sgf
(;B[pd];W[dd]
    (;B[qp];W[dq])
    (;B[dp];W[pp])
)
```

UI 中允许用户选择分支。

GIF 是线性的，因此：

- 默认导出主变化；
- 也可以导出用户当前选择的变化路径；
- v1 不要尝试把整个树的所有分支塞进一个 GIF。

---

## 4.3 浏览对局

用户必须可以：

- 第一手/初始局面；
- 上一手；
- 下一手；
- 最后一手；
- 拖动 slider；
- 键盘 ← / →；
- 自动播放；
- 调整预览播放速度。

显示：

```text
120 / 245
```

表示当前第 120 手，共 245 手。

### 可选增强

显示当前落子：

```text
第 120 手
白棋
Q10
```

其中 Q10 是显示坐标，不是 SGF 原始坐标。

---

## 5. 坐标体系

必须区分：

### SGF 坐标

SGF 使用类似：

```text
aa
pd
qq
```

左上角为原点。

### 围棋显示坐标

横坐标：

```text
A B C D E F G H J K L M N O P Q R S T
```

不使用 `I`。

纵坐标从棋盘底部向上增长。

例如 19 路棋盘左下角是：

```text
A1
```

右上角是：

```text
T19
```

不要把 SGF 的行列字母直接显示给用户。

---

## 6. 局面快照

导入后不要每次拖 slider 都重新从第 1 手算到当前手。

建议预生成轻量局面快照：

```ts
interface PositionSnapshot {
  index: number
  moveNumber: number

  board: number[][]

  moveAtVertex: Array<Array<number | null>>

  lastMove: {
    moveNumber: number
    color: 'black' | 'white'
    vertex: { x: number; y: number } | null
  } | null

  captures: {
    black: number
    white: number
  }
}
```

### moveAtVertex

用于绘制“棋子上的手数”。

例如：

```text
board[y][x] = 1
moveAtVertex[y][x] = 37
```

表示当前位置有黑棋，它是第 37 手下的。

如果该棋被提掉：

```text
board[y][x] = 0
moveAtVertex[y][x] = null
```

---

## 7. 棋盘 Renderer

核心 API：

```ts
function renderBoard(
  ctx: CanvasRenderingContext2D,
  snapshot: PositionSnapshot,
  options: RenderOptions
): void
```

建议 options：

```ts
interface RenderOptions {
  pixelWidth: number
  pixelHeight: number

  showCoordinates: boolean

  moveNumberMode:
    | 'none'
    | 'last'
    | 'all'

  showLastMoveMarker: boolean

  boardThemeId: string
  stoneThemeId: string
}
```

### 绘制顺序

```text
1. 棋盘背景
2. 网格
3. 星位
4. 坐标
5. 棋子
6. 手数
7. 最后一手标记
```

### HiDPI

页面 Canvas 要考虑 `devicePixelRatio`。

导出 Canvas 则严格使用用户选择的实际像素分辨率，例如：

```text
1024 × 1024
```

---

## 8. 棋盘主题

首版至少提供 5 种：

### Classic Wood

传统暖色木棋盘。

### Light Wood

浅色、现代风格。

### Paper

类似棋谱书/宣纸。

### Dark

暗色棋盘。

### Minimal

非常干净的扁平风格。

第一版尽量用 Canvas 程序化绘制：

- 颜色
- gradient
- 轻微 noise
- 木纹线条
- 阴影

这样不依赖外部图片，也没有资源许可证风险。

---

## 9. 棋子主题

首版至少提供 4 种：

### Classic Glossy

有高光和阴影。

### Flat

现代扁平圆形棋子。

### Slate & Shell

模拟蛤碁石、那智黑石的细微质感。

### High Contrast

适合小尺寸 GIF 和移动端。

所有主题都由相同接口绘制。

---

## 10. 棋子手数

设置：

```text
棋子手数
○ 不显示
○ 只显示最后一手
○ 显示全部
```

### 全部手数

必须考虑：

- 黑棋上使用浅色文字；
- 白棋上使用深色文字；
- 1 位、2 位、3 位数字动态调整字号；
- 被提掉的棋不再显示；
- Setup stone 不编号。

### 最后一手

可以选择：

- 数字；
- 小圆点；
- 小三角；
- 高亮环。

v1 最少实现数字 + 高亮环。

---

## 11. GIF 设置

UI 建议：

```text
GIF 设置

每手停留
[ 0.8 ] 秒

首帧停留
[ 1.2 ] 秒

末帧停留
[ 2.0 ] 秒

分辨率
[ 1024 × 1024 ▼ ]

棋盘坐标
[✓]

棋子手数
[ 全部 ▼ ]

最后一手标记
[✓]

棋盘主题
[ Classic Wood ▼ ]

棋子主题
[ Classic Glossy ▼ ]

路径
[ 主变化 ▼ ]

循环播放
[✓]

[ 生成 GIF ]
```

建议分辨率：

- 512
- 768
- 1024
- 1280

默认：

```text
frame = 800 ms
first = 1200 ms
last = 2000 ms
size = 1024
loop = true
```

---

## 12. GIF 编码架构

不要先把 250 张 PNG 存进内存。

应该：

```text
Snapshot 1
  ↓
render Canvas
  ↓
ImageData
  ↓
quantize
  ↓
writeFrame
  ↓
释放临时数据

Snapshot 2
...
```

先生成：

```ts
interface GifFramePlanItem {
  snapshotIndex: number
  delayMs: number
}
```

例如 3 手：

```ts
[
  { snapshotIndex: 0, delayMs: 1200 },
  { snapshotIndex: 1, delayMs: 800 },
  { snapshotIndex: 2, delayMs: 800 },
  { snapshotIndex: 3, delayMs: 2000 }
]
```

这里 snapshot 0 是初始棋盘。

### 初始局面

GIF 默认应该包含初始棋盘。

如果有让子/摆棋，则初始帧显示摆好后的局面。

---

## 13. GIF 导出性能

长棋谱可能有：

```text
200~350 手
```

1024×1024 RGBA 单帧约需要数 MB 临时像素空间。

因此不要缓存所有帧的 ImageData。

### UI

生成过程中显示：

```text
正在生成 GIF
137 / 245
56%
```

同时：

- 禁止连续重复点击；
- 最好支持取消；
- 不要让整个页面长时间完全无响应。

如果主线程明显卡顿，将 GIF 编码移动到 Web Worker。

---

## 14. GIF 调色板

GIF 每帧最多 256 色。

围棋棋盘比较适合固定/稳定调色板。

如果发现每帧单独 quantize 造成：

- 木纹闪烁；
- 棋子高光颜色变化；
- 文字边缘闪动；

则改为：

1. 从主题色生成基础 palette；
2. 或对少量代表帧采样；
3. 创建全局 palette；
4. 后续每帧复用 palette。

优先保证：

- 网格清楚；
- 手数清楚；
- 棋子轮廓稳定。

---

## 15. 导出结果

生成完成后显示：

- GIF 预览；
- 尺寸；
- 文件大小；
- 下载按钮。

文件名：

```text
Lee-Sedol-vs-AlphaGo-2016-03-09-211moves.gif
```

如果元数据不足：

```text
go-game-245moves.gif
```

文件名必须清理：

```text
/ \ : * ? " < > |
```

等非法字符。

---

## 16. 页面布局

桌面：

```text
┌────────────────────────────────────────────────────────────┐
│ SGF to GIF                         打开 SGF                │
├───────────────────────────────────┬────────────────────────┤
│                                   │ 黑：xxx                │
│                                   │ 白：xxx                │
│                                   │ 结果：xxx              │
│                                   │                        │
│            围棋棋盘               │ 棋盘主题               │
│                                   │ 棋子主题               │
│                                   │ 坐标                   │
│                                   │ 手数                   │
│                                   │                        │
│                                   │ GIF 设置               │
│                                   │ [生成 GIF]             │
├───────────────────────────────────┴────────────────────────┤
│ |<   <   ▶   >   >|      120 / 245                       │
│ ━━━━━━━━━━━━━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ 分支：Main / Variation 1                                  │
└────────────────────────────────────────────────────────────┘
```

移动端：

```text
棋盘
↓
走子控制
↓
棋局信息
↓
主题
↓
GIF 设置
```

---

## 17. 状态管理

建议逻辑状态：

```ts
interface AppState {
  gameCollection: NormalizedGame[]
  activeGameIndex: number

  selectedPath: string[]
  snapshots: PositionSnapshot[]
  currentSnapshotIndex: number

  renderSettings: RenderSettings
  exportSettings: GifExportOptions

  exportState:
    | { status: 'idle' }
    | { status: 'running'; current: number; total: number }
    | { status: 'done'; blob: Blob }
    | { status: 'error'; message: string }
}
```

项目规模不大时 React hooks/context 足够。

不要一开始为了状态管理引入过重框架。

---

## 18. 错误处理

不要只：

```ts
console.error(error)
```

UI 必须告诉用户发生了什么。

### 错误案例

#### SGF 无法解析

> 无法解析这个 SGF 文件。请确认文件格式是否完整。

#### 非围棋 SGF

> 当前文件不是围棋 GM[1] 棋谱。

#### 文件过大

> SGF 文件超过 10 MB。

#### 棋盘尺寸不支持

> 当前棋盘尺寸暂不支持：37 × 37。

#### GIF 生成失败

> GIF 生成失败。可以尝试降低输出分辨率后重新生成。

---

## 19. 安全和隐私

必须做到：

- SGF 不上传；
- 不调用任何远程转换 API；
- 不在 localStorage 长期保存原始 SGF，除非未来做明确的“最近棋谱”功能；
- 不将用户棋谱放入 analytics；
- 第三方主题图片不可远程加载后直接画入导出 Canvas。

---

## 20. 第三方主题资源规则

如果未来从开源项目增加真实材质，创建：

```text
docs/THIRD_PARTY_ASSETS.md
```

每个资源记录：

```text
名称：
文件：
作者：
来源：
License：
是否修改：
修改内容：
```

只使用许可证清晰的资源。

优先：

- MIT
- BSD
- Apache-2.0
- CC0
- 明确允许再分发的 CC BY

不要因为“GitHub 上公开”就认为图片可以直接使用。

---

## 21. GitHub Pages

项目使用 Vite。

仓库页面通常是：

```text
https://USERNAME.github.io/REPO/
```

因此必须正确配置 Vite `base`。

同时建立：

```text
.github/workflows/deploy.yml
```

流程：

```text
checkout
→ setup Node
→ npm ci
→ npm test
→ npm run build
→ upload-pages-artifact
→ deploy-pages
```

README 中告诉用户：

```text
Settings
→ Pages
→ Build and deployment
→ Source
→ GitHub Actions
```

---

## 22. 测试棋谱

必须创建小型 fixture。

### basic.sgf

```sgf
(;GM[1]FF[4]SZ[9]PB[Black]PW[White]
;B[dd]
;W[fd]
;B[de]
;W[fe])
```

### pass.sgf

```sgf
(;GM[1]FF[4]SZ[9]
;B[dd]
;W[]
;B[ee])
```

### handicap.sgf

```sgf
(;GM[1]FF[4]SZ[9]HA[2]AB[cg][gc]PL[W]
;W[ee]
;B[ef])
```

### variation.sgf

```sgf
(;GM[1]FF[4]SZ[9]
;B[dd]
;W[fd]
(;B[df];W[ff])
(;B[cf];W[ce]))
```

还需要专门写 capture fixture。

---

## 23. 自动化测试

至少覆盖：

### SGF

- parse basic game
- metadata
- 9/13/19 board
- pass
- setup stones
- variations

### Board reconstruction

- 单提
- 多提
- 摆黑
- 摆白
- AE 删除
- 被提棋手数清空
- pass 手数增加

### 坐标

- SGF → internal vertex
- internal vertex → A1/T19 display label
- 跳过 I

### GIF frame plan

- 初始帧；
- 普通帧 delay；
- 首帧 delay；
- 末帧 delay；
- 分支 path。

---

## 24. Git 提交阶段

建议 Codex 按阶段提交。

```text
feat: scaffold vite react app
feat: add sgf import and parsing
feat: reconstruct go board snapshots
feat: add canvas board renderer
feat: add move navigation
feat: add board and stone themes
feat: add gif export
feat: add variation export
feat: add github pages deployment
test: add sgf fixtures and integration coverage
docs: add usage and attribution docs
```

---

## 25. MVP 与后续功能

### MVP

必须有：

- SGF 导入；
- 走子浏览；
- 9/13/19；
- 提子；
- pass；
- handicap；
- main line；
- 多主题；
- 坐标；
- 手数；
- GIF；
- GitHub Pages。

### v1

增加：

- variation viewer；
- current variation export；
- 多 GameTree；
- export progress；
- cancel；
- responsive；
- 主题优化。

### Future

可以以后再做：

- APNG；
- WebM/MP4；
- 分享 URL；
- SGF 编辑；
- 落子音效；
- 评论字幕；
- 分支树可视化；
- AI 胜率；
- KataGo；
- 自定义主题上传；
- 导出局部棋盘；
- 生成棋谱长图。

不要让 Future 功能拖慢第一版。

---

## 26. 验收标准

### 文件

- [ ] 可以导入 `.sgf`
- [ ] 不上传 SGF
- [ ] 错误文件有明确提示

### 棋局

- [ ] 浏览初始局面
- [ ] 浏览任意一手
- [ ] 提子正确
- [ ] pass 正确
- [ ] setup stone 正确
- [ ] handicap 正确
- [ ] variation 可切换

### 外观

- [ ] 至少 5 种棋盘
- [ ] 至少 4 种棋子
- [ ] 坐标开关
- [ ] 手数 none / last / all
- [ ] 最后一手可标记

### GIF

- [ ] 每手时长可设置
- [ ] 首帧时长可设置
- [ ] 末帧时长可设置
- [ ] 512/768/1024/1280
- [ ] 可循环
- [ ] 主变化可导出
- [ ] 当前变化可导出
- [ ] 导出的主题与网页预览一致
- [ ] 导出的坐标设置一致
- [ ] 导出的手数设置一致
- [ ] 200+ 手棋谱可以成功导出
- [ ] GIF 可以下载

### 工程

- [ ] `npm test` 通过
- [ ] TypeScript 无 error
- [ ] `npm run build` 通过
- [ ] GitHub Pages workflow 通过
- [ ] README 完整
- [ ] 第三方资源有 license 记录

---

## 27. 参考

SGF FF[4] specification:

https://www.red-bean.com/sgf/

Sabaki SGF parser:

https://github.com/SabakiHQ/sgf

Sabaki Go board:

https://github.com/SabakiHQ/go-board

Shudan:

https://github.com/SabakiHQ/Shudan

Sabaki:

https://github.com/SabakiHQ/Sabaki

gifenc:

https://github.com/mattdesl/gifenc

Vite static deployment / GitHub Pages:

https://vite.dev/guide/static-deploy.html#github-pages
