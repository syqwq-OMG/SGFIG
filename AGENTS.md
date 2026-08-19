# AGENTS.md

## 1. Project Mission

Build a browser-only Go/Weiqi SGF viewer and animated GIF exporter that can be deployed to GitHub Pages.

The application must:

1. Import local `.sgf` files.
2. Parse Go SGF records and browse every move.
3. Correctly reconstruct board states including captures and setup stones.
4. Offer multiple board and stone visual themes.
5. Export the selected game line as an animated `.gif`.
6. Allow users to configure frame duration, coordinates, move numbers, resolution, and visual theme.
7. Perform all processing locally in the browser. No backend and no file upload is allowed.

Read `docs/IMPLEMENTATION_SPEC.md` before changing architecture or implementing features.

---

## 2. Hard Constraints

- Frontend-only static application.
- Must build with `npm run build`.
- Build output must be deployable to GitHub Pages.
- TypeScript strict mode must remain enabled.
- Do not add a backend, database, authentication, cloud storage, or server-side image conversion.
- SGF contents and generated images must never leave the user's browser.
- Preview and GIF export MUST use the same rendering core. Do not implement one renderer for the UI and another for GIF frames.
- Do not hotlink board/stone textures from third-party sites.
- Any bundled third-party visual asset must have a known permissive license and an attribution entry.
- Avoid large UI frameworks unless clearly necessary.
- Do not reimplement SGF parsing from scratch unless the selected parser proves unusable.
- Add automated tests for SGF state reconstruction and GIF frame planning.

---

## 3. Recommended Stack

Use:

- React
- TypeScript
- Vite
- Vitest
- `@sabaki/sgf`
- `@sabaki/go-board`
- `gifenc`

Optional:

- `zustand` only if state management becomes difficult with React hooks/context.
- `lucide-react` for small UI icons.

Do not use a server-rendered framework.

---

## 4. Architecture Rules

Keep the following layers separate:

```text
SGF file
  ↓
SGF parser
  ↓
Normalized GameTree
  ↓
Board State Builder
  ↓
PositionSnapshot[]
  ↓
Shared Canvas Renderer
  ├── interactive preview
  └── GIF encoder
```

Suggested source tree:

```text
src/
  app/
    App.tsx
  components/
    FileDropzone.tsx
    BoardViewer.tsx
    GameInfoPanel.tsx
    MoveControls.tsx
    MoveSlider.tsx
    VariationSelector.tsx
    ExportPanel.tsx
    ThemeSelector.tsx
    ExportProgress.tsx
  core/
    sgf/
      parseSgf.ts
      normalizeGameTree.ts
      sgfCoordinates.ts
      types.ts
    game/
      buildSnapshots.ts
      selectVariationPath.ts
      types.ts
    render/
      renderBoard.ts
      renderCoordinates.ts
      renderGrid.ts
      renderStones.ts
      renderMarkers.ts
      geometry.ts
      types.ts
    gif/
      buildFramePlan.ts
      exportGif.ts
      types.ts
  themes/
    boardThemes.ts
    stoneThemes.ts
    themeTypes.ts
  hooks/
  utils/
  test/
public/
  assets/
    themes/
docs/
  IMPLEMENTATION_SPEC.md
  THIRD_PARTY_ASSETS.md
```

The actual structure may be adjusted, but the `sgf`, `game`, `render`, and `gif` responsibilities must remain separated.

---

## 5. Domain Model

Use explicit types rather than passing raw SGF node objects throughout the UI.

Minimum normalized types:

```ts
export type StoneColor = 'black' | 'white';

export interface Vertex {
  x: number;
  y: number;
}

export interface MoveRecord {
  moveNumber: number;
  color: StoneColor;
  vertex: Vertex | null; // null means pass
  nodeId: string | number;
}

export interface SetupChange {
  addBlack: Vertex[];
  addWhite: Vertex[];
  addEmpty: Vertex[];
}

export interface GameMetadata {
  boardWidth: number;
  boardHeight: number;
  blackName?: string;
  whiteName?: string;
  blackRank?: string;
  whiteRank?: string;
  result?: string;
  komi?: string;
  handicap?: string;
  rules?: string;
  event?: string;
  date?: string;
  gameName?: string;
}

export interface PositionSnapshot {
  index: number;
  moveNumber: number;
  board: number[][];
  moveAtVertex: Array<Array<number | null>>;
  lastMove: MoveRecord | null;
  captures: {
    black: number;
    white: number;
  };
}
```

`moveAtVertex[y][x]` stores the move number of the stone currently occupying the point. When a stone is captured, its entry must be cleared. Setup stones have `null` move number.

---

## 6. SGF Support Requirements

The app primarily supports Go records:

- `GM[1]`
- `FF[4]`
- `SZ`
- `B`
- `W`
- `AB`
- `AW`
- `AE`
- `PL`
- common metadata such as `PB`, `PW`, `BR`, `WR`, `KM`, `RE`, `RU`, `EV`, `DT`, `GN`, `HA`
- pass moves
- game-tree variations
- collections containing multiple game trees

Rules:

1. Browser parsing must use `@sabaki/sgf`'s string parser, not Node-only file APIs.
2. Read files with browser APIs (`File.arrayBuffer()` / `FileReader`).
3. UTF-8 is the preferred path. Gracefully report unsupported/invalid encodings rather than silently corrupting text.
4. Do not assume every SGF is 19×19.
5. At minimum support square boards 9×9, 13×13, and 19×19.
6. Rectangular `SZ[w:h]` may be parsed and rendered if straightforward; otherwise display a clear unsupported-board error.
7. Treat `B[]` or `W[]` as pass.
8. Setup properties (`AB/AW/AE`) can appear beyond the root and must be applied at the node where they occur.
9. Do not assume every node contains a move.
10. Preserve variations as a tree.

Variation behavior:

- The viewer can traverse all branches.
- The UI displays which child variation is selected when a node branches.
- GIF export exports one linear path at a time.
- Default export path is the SGF main line (first child at each branch).
- If the user navigates into another branch, provide “Export current variation path”.
- Do not attempt to encode multiple branches simultaneously into one GIF in v1.

Collections:

- If an SGF contains multiple game trees, show a game selector.
- Default to the first game.

---

## 7. Board State Reconstruction

Use `@sabaki/go-board` or equivalent tested logic for board evolution.

For each node along the selected path:

1. Apply `AE`.
2. Apply `AB`.
3. Apply `AW`.
4. Apply a `B` or `W` move if present.
5. Update captures.
6. Update `moveAtVertex`.
7. Store a snapshot if the node meaningfully changes the board or corresponds to a move.

Important:

- Captured stones must disappear from both `board` and `moveAtVertex`.
- Pass moves increase move number but do not change board occupancy.
- Handicap/setup stones are not numbered as normal moves.
- SGF is a record, not an interactive legality checker. Prefer reproducing the SGF record over rejecting uncommon historical/editor-generated positions.
- Invalid coordinates or unrecoverable board states should produce a visible parse warning with node context.

---

## 8. Canvas Rendering

Use one shared rendering function:

```ts
renderBoard(
  ctx: CanvasRenderingContext2D,
  snapshot: PositionSnapshot,
  renderOptions: RenderOptions
): void
```

The exact same function must be used for:

- the on-screen preview canvas
- every GIF frame

### RenderOptions

```ts
export interface RenderOptions {
  pixelWidth: number;
  pixelHeight: number;

  showCoordinates: boolean;
  coordinateSystem: 'go';

  moveNumberMode: 'none' | 'last' | 'all';
  showLastMoveMarker: boolean;

  boardThemeId: string;
  stoneThemeId: string;

  marginRatio: number;
}
```

### Coordinate convention

For displayed Go coordinates:

- columns: `A B C D E F G H J K L M N O P Q R S T`
- skip `I`
- rows increase from bottom to top
- SGF internal coordinates are separate and must not be reused directly as display labels

### Rendering order

1. background / board texture
2. grid
3. star points
4. coordinates
5. stones
6. move numbers
7. last-move marker

### Move-number text

When `moveNumberMode === 'all'`:

- Draw the move number on every surviving numbered stone.
- Use a contrasting text color.
- Dynamically reduce font size for 3-digit move numbers.
- Never draw numbers on setup/handicap stones unless they correspond to actual move records.

When `moveNumberMode === 'last'`:

- Only label the latest move.

---

## 9. Themes

Initial built-in board themes must be generated programmatically where possible:

Board themes:

1. `classic-wood`
2. `light-wood`
3. `paper`
4. `dark`
5. `minimal`

Stone themes:

1. `classic-glossy`
2. `flat`
3. `slate-shell`
4. `high-contrast`

Use gradients, highlights, shadows, subtle noise, and procedural texture so the app does not depend on copyrighted photographic resources.

Create a theme registry:

```ts
interface BoardTheme {
  id: string;
  name: string;
  renderBackground: (...args: any[]) => void;
  gridColor: string;
  starPointColor: string;
  coordinateColor: string;
}

interface StoneTheme {
  id: string;
  name: string;
  renderStone: (...args: any[]) => void;
}
```

If third-party image assets are added later:

- store them locally under `public/assets/themes/...`
- verify license before commit
- document source URL, author, license, and modified/unmodified status in `docs/THIRD_PARTY_ASSETS.md`
- never load them from a remote URL at runtime

---

## 10. Viewer UI

Desktop layout:

```text
┌───────────────────────────────────────────────────────┐
│ Header: app name | Open SGF | filename                │
├──────────────────────────────┬────────────────────────┤
│                              │ Game metadata          │
│                              │ Theme                  │
│         Go Board             │ Export settings        │
│                              │                        │
│                              │ Export button          │
├──────────────────────────────┴────────────────────────┤
│ ◀◀  ◀  ▶  ▶▶  Play/Pause  Move 120 / 245            │
│ ─────────────────── slider ────────────────────────── │
│ Variation controls / move comment if available       │
└───────────────────────────────────────────────────────┘
```

Responsive behavior:

- On narrow screens, stack settings below the board.
- Board remains square and fits viewport width.
- Controls remain usable by touch.

### Required navigation

- first position
- previous move
- next move
- last move
- slider
- keyboard Left / Right
- autoplay
- autoplay speed selector
- branch selection when variations exist

Autoplay speed is a viewer-only option and must not silently overwrite GIF frame duration.

---

## 11. File Import UX

Support:

- file picker
- drag-and-drop
- `.sgf` extension
- reasonable size guard, initially 10 MB
- replace current file without page refresh

After import show:

- filename
- board size
- players
- result
- total moves in selected path
- number of variations if present

Privacy text:

> SGF files are processed locally in your browser and are not uploaded.

Error states must be human-readable.

Examples:

- invalid SGF syntax
- no Go game found
- unsupported board size
- empty collection
- file too large
- decoding failed

---

## 12. GIF Export

Use `gifenc`.

Do not render DOM screenshots. Render each frame directly to an offscreen canvas with the shared canvas renderer.

### Export settings

Minimum:

```ts
interface GifExportOptions {
  frameDelayMs: number;       // default 800
  firstFrameDelayMs: number;  // default 1200
  finalFrameDelayMs: number;  // default 2000

  outputSize: 512 | 768 | 1024 | 1280;
  loop: boolean;              // default true

  showCoordinates: boolean;
  moveNumberMode: 'none' | 'last' | 'all';
  showLastMoveMarker: boolean;

  boardThemeId: string;
  stoneThemeId: string;

  pathMode: 'main-line' | 'current-variation';
}
```

UI may expose:

- normal move duration: 0.1–10.0 s
- first-frame duration
- final-frame duration
- output resolution
- coordinates on/off
- move numbers: none / latest / all
- last move marker on/off
- board theme
- stone theme
- infinite loop on/off
- main line / current variation

### Frame plan

The export pipeline should first generate a lightweight frame plan:

```ts
interface GifFramePlanItem {
  snapshotIndex: number;
  delayMs: number;
}
```

Then render and encode sequentially.

Do not store full RGBA data for every move at once.

Recommended flow:

```text
for each frame:
  render snapshot to offscreen canvas
  get ImageData
  quantize
  map to palette
  write GIF frame
  release temporary arrays where possible
```

### Performance requirements

- Keep UI responsive during long exports.
- Yield back to the browser periodically or move encoding to a Web Worker if needed.
- Show progress: `rendering frame X / N`.
- Provide cancel action if practical.
- Disable duplicate export clicks while exporting.
- Revoke object URLs after they are no longer needed.

### GIF quality

For a Go board, prefer stable palettes and clean text over photographic dithering.

Test:

- 50 moves
- 200 moves
- 300+ moves
- 1024×1024 output

If per-frame quantization causes visible color flicker, implement a shared/global palette based on theme colors plus representative rendered frames.

---

## 13. Export Result UX

After encoding:

- show GIF preview
- show file size
- provide a download button
- filename pattern:

```text
<black>-vs-<white>-<date>-<moves>moves.gif
```

Sanitize invalid filename characters.

Fallback:

```text
go-game-<moves>moves.gif
```

---

## 14. GitHub Pages Deployment

Use Vite static deployment via GitHub Actions.

Requirements:

- production build succeeds with `npm run build`
- `vite.config.ts` supports GitHub repository subpaths
- do not hardcode absolute `/assets/...` paths that break under `/<repo>/`
- add `.github/workflows/deploy.yml`
- deploy `dist`
- README explains how to set GitHub Pages source to GitHub Actions

Recommended base strategy:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? '/REPOSITORY_NAME/' : '/',
})
```

If repository name is not known when scaffolding, use an environment variable or clearly documented placeholder instead of silently guessing it.

---

## 15. Tests

### Unit tests

SGF coordinate conversion:

- `aa`
- upper-right
- lower-left
- pass

Game reconstruction:

- normal moves
- single capture
- multi-stone capture
- setup stones
- `AE`
- handicap
- pass
- variations
- non-move nodes

Move labels:

- captured move number removed
- setup stones unnumbered
- surviving stones retain original move number

Frame planner:

- first/normal/final delays
- main line
- current selected variation

### Rendering tests

At minimum verify geometry numerically:

- intersection positions
- margins
- star points
- coordinate label generation

Visual snapshot tests are optional but useful.

### Integration test fixtures

Create small SGF fixtures under `src/test/fixtures/`:

- `simple-9x9.sgf`
- `capture.sgf`
- `handicap.sgf`
- `pass.sgf`
- `variations.sgf`
- `setup-edits.sgf`
- `long-game.sgf`

---

## 16. Definition of Done

Do not declare the task complete until all are true:

- [ ] User can open a local SGF.
- [ ] Game metadata is shown.
- [ ] User can jump to any move.
- [ ] Captures display correctly.
- [ ] Passes do not break navigation.
- [ ] Handicap/setup stones render correctly.
- [ ] Variations can be navigated.
- [ ] At least 5 board themes exist.
- [ ] At least 4 stone themes exist.
- [ ] Coordinates can be toggled.
- [ ] Move numbers support none/latest/all.
- [ ] GIF frame duration can be configured.
- [ ] First and final frame durations can be configured.
- [ ] GIF resolution can be configured.
- [ ] GIF uses exactly the selected visual settings.
- [ ] GIF downloads successfully.
- [ ] A 200+ move SGF exports without crashing in a modern desktop browser.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] GitHub Pages workflow exists.
- [ ] README contains local-development and deployment instructions.
- [ ] No SGF content is transmitted over the network.

---

## 17. Implementation Order

Work in these milestones and keep the app runnable after each milestone.

### Milestone 1 — Scaffold
- Vite + React + TypeScript
- base layout
- tests
- GitHub Pages workflow skeleton

### Milestone 2 — SGF
- local file import
- parser
- metadata
- normalized game tree
- test fixtures

### Milestone 3 — Position engine
- board reconstruction
- captures
- pass
- setup stones
- variation path
- snapshots

### Milestone 4 — Canvas viewer
- board geometry
- grid/star points
- stones
- coordinates
- move numbers
- navigation

### Milestone 5 — Themes
- procedural board themes
- procedural stone themes
- theme selectors

### Milestone 6 — GIF
- offscreen rendering
- frame plan
- `gifenc`
- progress
- download
- memory/performance fixes

### Milestone 7 — UX + deployment
- responsive layout
- errors
- accessibility
- README
- GitHub Pages production test

After each milestone:

1. run tests
2. run TypeScript check
3. run production build
4. fix regressions before proceeding

---

## 18. Coding Standards

- Prefer small pure functions for SGF conversion, board geometry, frame planning, and naming.
- Do not put parsing, board reconstruction, rendering, and React state in one component.
- Avoid `any`.
- Avoid mutable global state.
- Keep renderer deterministic.
- Avoid network requests for core functionality.
- Surface recoverable SGF warnings to the UI.
- Add comments for SGF coordinate conventions because they are easy to confuse with displayed Go coordinates.
- Do not prematurely optimize, but treat export memory usage as a first-class concern.
