import {useEffect, useMemo, useRef, useState} from 'react'
import {ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Download, Languages, Pause, Play, Square, WandSparkles} from 'lucide-react'
import {BoardViewer} from '../components/BoardViewer'
import {FileDropzone} from '../components/FileDropzone'
import {buildSnapshots} from '../core/game/buildSnapshots'
import {countVariations, selectVariationPath} from '../core/game/selectVariationPath'
import type {GifExportOptions} from '../core/gif/types'
import {displayChineseNumber, displayCoordinate} from '../core/sgf/sgfCoordinates'
import {boardMarginRatio} from '../core/render/geometry'
import type {NormalizedGame} from '../core/sgf/types'
import {boardThemes} from '../themes/boardThemes'
import {stoneThemes} from '../themes/stoneThemes'
import {gifFilename} from '../utils/filename'
import {languageNames, localizeError, themeName, translate, type Language, type TranslationKey} from '../i18n'

const initialExport: GifExportOptions = {frameDelayMs: 800, firstFrameDelayMs: 1200, finalFrameDelayMs: 2000, outputSize: 1024, loop: true, showCoordinates: true, coordinateSystem: 'english', coordinateEdges: 'all', coordinateFontScale: 1, coordinateFontWeight: 600, moveNumberMode: 'last', showLastMoveMarker: true, naturalStonePlacement: false, moveNumberScale: 1, boardThemeId: 'classic-wood', stoneThemeId: 'classic-glossy', pathMode: 'main-line'}

export function App() {
  const [games, setGames] = useState<NormalizedGame[]>([]), [gameIndex, setGameIndex] = useState(0), [filename, setFilename] = useState('')
  const [choices, setChoices] = useState<Record<string, number>>({}), [current, setCurrent] = useState(0), [error, setError] = useState('')
  const [settings, setSettings] = useState(initialExport), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(800)
  const [language, setLanguage] = useState<Language>('zh')
  const [exportState, setExportState] = useState<{kind: 'idle' | 'running' | 'done' | 'error'; current?: number; total?: number; url?: string; blob?: Blob; message?: string}>({kind: 'idle'})
  const abortRef = useRef<AbortController | null>(null), game = games[gameIndex]
  const t = (key: TranslationKey, variables?: Record<string, string | number>) => translate(language, key, variables)
  const path = useMemo(() => game ? selectVariationPath(game, choices) : null, [game, choices])
  const snapshots = useMemo(() => game && path ? buildSnapshots(game, path.nodeIds) : [], [game, path])
  const snapshot = snapshots[Math.min(current, Math.max(0, snapshots.length - 1))]

  const importText = async (text: string, name: string) => {
    if (name.startsWith('!')) { setError(localizeError(language, name.slice(1))); return }
    try { const {parseSgfCollection} = await import('../core/sgf/parseSgf'); const parsed = parseSgfCollection(text); setGames(parsed); setGameIndex(0); setChoices({}); setCurrent(0); setFilename(name); setError(''); setPlaying(false) }
    catch (reason) { setError(localizeError(language, reason instanceof Error ? reason.message : '无法读取棋谱。')) }
  }
  useEffect(() => { setCurrent(value => Math.min(value, Math.max(0, snapshots.length - 1))) }, [snapshots.length])
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setCurrent(value => { if (value >= snapshots.length - 1) {setPlaying(false); return value} return value + 1 }), speed)
    return () => window.clearInterval(timer)
  }, [playing, snapshots.length, speed])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return
      if (event.key === 'ArrowLeft') setCurrent(value => Math.max(0, value - 1))
      if (event.key === 'ArrowRight') setCurrent(value => Math.min(snapshots.length - 1, value + 1))
    }
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key)
  }, [snapshots.length])
  useEffect(() => () => { if (exportState.url) URL.revokeObjectURL(exportState.url) }, [exportState.url])

  const update = <K extends keyof GifExportOptions>(key: K, value: GifExportOptions[K]) => setSettings(previous => ({...previous, [key]: value}))
  const returnHome = () => {
    abortRef.current?.abort(); setPlaying(false)
    if (exportState.url) URL.revokeObjectURL(exportState.url)
    setExportState({kind: 'idle'}); setGames([]); setGameIndex(0); setChoices({}); setCurrent(0); setFilename(''); setError('')
  }
  const formattedVertex = snapshot?.lastMove?.vertex && game
    ? settings.coordinateSystem === 'chinese'
      ? `${snapshot.lastMove.vertex.x + 1}·${displayChineseNumber(snapshot.lastMove.vertex.y + 1)}`
      : displayCoordinate(snapshot.lastMove.vertex, game.metadata.boardHeight)
    : null
  const startExport = async () => {
    if (!game) return
    const exportPath = settings.pathMode === 'main-line' ? selectVariationPath(game) : selectVariationPath(game, choices)
    const exportSnapshots = buildSnapshots(game, exportPath.nodeIds), abort = new AbortController(); abortRef.current = abort
    if (exportState.url) URL.revokeObjectURL(exportState.url)
    setExportState({kind: 'running', current: 0, total: exportSnapshots.length})
    try {
      const {exportGif} = await import('../core/gif/exportGif')
      const blob = await exportGif(exportSnapshots, settings, {signal: abort.signal, onProgress: (now, total) => setExportState({kind: 'running', current: now, total})})
      setExportState({kind: 'done', blob, url: URL.createObjectURL(blob)})
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError') setExportState({kind: 'idle'})
      else setExportState({kind: 'error', message: t('exportFailed')})
    } finally { abortRef.current = null }
  }

  return <div className="app-shell">
    <header><button className="brand-button" aria-label={t('home')} onClick={returnHome}>SGFIG</button><div className="header-actions"><label className="language-select"><Languages size={17} /><span className="sr-only">{t('language')}</span><select aria-label={t('language')} value={language} onChange={event => setLanguage(event.target.value as Language)}>{(Object.keys(languageNames) as Language[]).map(code => <option key={code} value={code}>{languageNames[code]}</option>)}</select></label><FileDropzone onText={importText} openLabel={t('openSgf')} dropLabel={t('dropFile')} /></div></header>
    {error && <div className="alert" role="alert">{error}</div>}
    {!game || !snapshot ? <main className="welcome"><h2>{t('welcomeTitle')}</h2><p>{t('welcomeBody')}</p><FileDropzone onText={importText} openLabel={t('openSgf')} dropLabel={t('dropFile')} /></main> : <>
      <main className="workspace">
        <section className="viewer-panel">
          <div className="file-line"><span>{filename}</span><b>{game.metadata.boardWidth} × {game.metadata.boardHeight}</b></div>
          <BoardViewer snapshot={snapshot} options={{coordinateSystem: settings.coordinateSystem, coordinateEdges: settings.coordinateEdges, coordinateFontScale: settings.coordinateFontScale, coordinateFontWeight: settings.coordinateFontWeight, marginRatio: boardMarginRatio(settings.showCoordinates, settings.coordinateSystem), showCoordinates: settings.showCoordinates, moveNumberMode: settings.moveNumberMode, showLastMoveMarker: settings.showLastMoveMarker, naturalStonePlacement: settings.naturalStonePlacement, moveNumberScale: settings.moveNumberScale, boardThemeId: settings.boardThemeId, stoneThemeId: settings.stoneThemeId}} />
          <div className="move-summary"><strong>{snapshot.moveNumber || t('initial')}</strong><span>{snapshot.lastMove ? `${t(snapshot.lastMove.color === 'black' ? 'black' : 'white')} ${formattedVertex ?? t('pass')}` : t('gameStart')}</span><span>{t('captures', snapshot.captures)}</span></div>
        </section>
        <aside>
          {games.length > 1 && <Field label={t('game')}><select value={gameIndex} onChange={event => {setGameIndex(Number(event.target.value)); setChoices({}); setCurrent(0)}}>{games.map((item, index) => <option key={item.id} value={index}>{t('gameNo', {n: index + 1})} · {item.metadata.blackName ?? t('black')} vs {item.metadata.whiteName ?? t('white')}</option>)}</select></Field>}
          <section className="card metadata"><h2>{t('gameInfo')}</h2><Info label={t('black')} value={[game.metadata.blackName, game.metadata.blackRank].filter(Boolean).join(' · ') || '—'} /><Info label={t('white')} value={[game.metadata.whiteName, game.metadata.whiteRank].filter(Boolean).join(' · ') || '—'} /><Info label={t('result')} value={game.metadata.result ?? '—'} /><Info label={t('event')} value={game.metadata.event ?? game.metadata.gameName ?? '—'} /><Info label={t('date')} value={game.metadata.date ?? '—'} /><div className="stat-row"><span><b>{snapshots.at(-1)?.moveNumber ?? 0}</b> {t('moves')}</span><span><b>{countVariations(game)}</b> {t('variations')}</span></div>{game.warningMessages.length > 0 && <details className="warnings"><summary>{game.warningMessages.length} {t('warnings')}</summary>{game.warningMessages.map(message => <p key={message}>{message}</p>)}</details>}</section>
          <section className="card"><h2>{t('visual')}</h2><Field label={t('board')}><select value={settings.boardThemeId} onChange={event => update('boardThemeId', event.target.value)}>{boardThemes.map(theme => <option key={theme.id} value={theme.id}>{themeName(language, theme.id, theme.name)}</option>)}</select></Field><Field label={t('stones')}><select value={settings.stoneThemeId} onChange={event => update('stoneThemeId', event.target.value)}>{stoneThemes.map(theme => <option key={theme.id} value={theme.id}>{themeName(language, theme.id, theme.name)}</option>)}</select></Field><Field label={t('moveNumbers')}><select value={settings.moveNumberMode} onChange={event => update('moveNumberMode', event.target.value as GifExportOptions['moveNumberMode'])}><option value="none">{t('none')}</option><option value="last">{t('lastOnly')}</option><option value="all">{t('all')}</option></select></Field><RangeField label={t('numberSize')} value={settings.moveNumberScale} min={.65} max={1.4} step={.05} displayValue={`${Math.round(settings.moveNumberScale * 100)}%`} onChange={value => update('moveNumberScale', value)} /><Check label={t('naturalPlacement')} value={settings.naturalStonePlacement} onChange={value => update('naturalStonePlacement', value)} /><Check label={t('coordinates')} value={settings.showCoordinates} onChange={value => update('showCoordinates', value)} />{settings.showCoordinates && <><Field label={t('coordinateStyle')}><select value={settings.coordinateSystem} onChange={event => update('coordinateSystem', event.target.value as GifExportOptions['coordinateSystem'])}><option value="english">{t('englishCoordinates')}</option><option value="chinese">{t('chineseCoordinates')}</option></select></Field><EdgeSelector label={t('coordinateEdges')} value={settings.coordinateEdges} labels={{all: t('allEdges'), 'top-left': t('topLeft'), 'top-right': t('topRight'), 'bottom-left': t('bottomLeft'), 'bottom-right': t('bottomRight')}} onChange={value => update('coordinateEdges', value)} /><RangeField label={t('coordinateSize')} value={settings.coordinateFontScale} min={.75} max={1.6} step={.05} displayValue={`${Math.round(settings.coordinateFontScale * 100)}%`} onChange={value => update('coordinateFontScale', value)} /><Field label={t('coordinateWeight')}><select value={settings.coordinateFontWeight} onChange={event => update('coordinateFontWeight', Number(event.target.value) as GifExportOptions['coordinateFontWeight'])}><option value="400">{t('regular')}</option><option value="500">{t('medium')}</option><option value="600">{t('semibold')}</option><option value="700">{t('bold')}</option></select></Field></>}<Check label={t('lastMarker')} value={settings.showLastMoveMarker} onChange={value => update('showLastMoveMarker', value)} /></section>
          <section className="card"><h2>{t('gifExport')}</h2><div className="time-grid"><NumberField label={t('perMove')} value={settings.frameDelayMs / 1000} onChange={value => update('frameDelayMs', value * 1000)} /><NumberField label={t('firstFrame')} value={settings.firstFrameDelayMs / 1000} onChange={value => update('firstFrameDelayMs', value * 1000)} /><NumberField label={t('finalFrame')} value={settings.finalFrameDelayMs / 1000} onChange={value => update('finalFrameDelayMs', value * 1000)} /></div><Field label={t('resolution')}><select aria-label={t('resolution')} value={settings.outputSize} onChange={event => update('outputSize', Number(event.target.value) as GifExportOptions['outputSize'])}>{[512,768,1024,1280].map(size => <option key={size}>{size}</option>)}</select></Field><Field label={t('exportPath')}><select value={settings.pathMode} onChange={event => update('pathMode', event.target.value as GifExportOptions['pathMode'])}><option value="main-line">{t('mainLine')}</option><option value="current-variation">{t('currentPath')}</option></select></Field><Check label={t('loop')} value={settings.loop} onChange={value => update('loop', value)} />
            {exportState.kind === 'running' ? <div className="progress"><div><span>{t('generating', {current: exportState.current ?? 0, total: exportState.total ?? 0})}</span><button onClick={() => abortRef.current?.abort()}><Square size={13} /> {t('cancel')}</button></div><progress value={exportState.current} max={exportState.total} /></div> : <button className="export-button icon-button" onClick={() => void startExport()}><WandSparkles size={17} /> {t('generate')}</button>}
            {exportState.kind === 'error' && <p className="inline-error">{exportState.message}</p>}
            {exportState.kind === 'done' && exportState.url && <div className="result"><img src={exportState.url} alt="GIF preview" /><div><span>{((exportState.blob?.size ?? 0) / 1024 / 1024).toFixed(2)} MB</span><a href={exportState.url} download={gifFilename(game.metadata, snapshots.at(-1)?.moveNumber ?? 0)}><Download size={15} /> {t('download')}</a></div></div>}
          </section>
        </aside>
      </main>
      <footer className="controls"><div className="control-row"><button aria-label={t('first')} onClick={() => setCurrent(0)}><ChevronFirst /></button><button aria-label={t('previous')} onClick={() => setCurrent(value => Math.max(0, value - 1))}><ChevronLeft /></button><button className={`play ${playing ? 'is-playing' : ''}`} aria-label={playing ? t('pause') : t('play')} onClick={() => setPlaying(value => !value)}>{playing ? <Pause /> : <Play />}</button><button aria-label={t('next')} onClick={() => setCurrent(value => Math.min(snapshots.length - 1, value + 1))}><ChevronRight /></button><button aria-label={t('last')} onClick={() => setCurrent(snapshots.length - 1)}><ChevronLast /></button><strong>{snapshot.moveNumber} <small>/ {snapshots.at(-1)?.moveNumber}</small></strong><RangeField compact label={t('previewSpeed')} value={speed / 1000} min={.1} max={3} step={.1} displayValue={`${(speed / 1000).toFixed(1)}s`} onChange={value => setSpeed(Math.round(value * 1000))} /></div><input aria-label={t('moveNumbers')} type="range" min={0} max={Math.max(0, snapshots.length - 1)} value={current} onChange={event => {setCurrent(Number(event.target.value)); setPlaying(false)}} />
        <div className="branches">{path?.nodeIds.filter(id => game.nodes[id].children.length > 1).map(id => <label key={id}>{t('branch')} <select value={choices[id] ?? 0} onChange={event => {setChoices(previous => ({...previous, [id]: Number(event.target.value)})); setCurrent(0)}}>{game.nodes[id].children.map((_, index) => <option key={index} value={index}>{index === 0 ? t('mainLine') : t('variation', {n: index})}</option>)}</select></label>)}{!countVariations(game) && <span>{t('noBranches')}</span>}</div>
      </footer>
    </>}
    <div className="privacy">{t('privacy')}</div>
  </div>
}

function Field({label, children}: {label: string; children: React.ReactNode}) { return <label className="field"><span>{label}</span>{children}</label> }
function NumberField({label, value, onChange}: {label: string; value: number; onChange: (value: number) => void}) { return <label className="number-field"><span>{label}</span><input type="number" min="0.1" max="10" step="0.1" value={value} onChange={event => onChange(Math.min(10, Math.max(.1, Number(event.target.value))))} /></label> }
function RangeField({label, value, min, max, step, displayValue, compact = false, onChange}: {label: string; value: number; min: number; max: number; step: number; displayValue: string; compact?: boolean; onChange: (value: number) => void}) { return <label className={`range-field ${compact ? 'compact' : ''}`}><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /><b>{displayValue}</b></label> }
function Check({label, value, onChange}: {label: string; value: boolean; onChange: (value: boolean) => void}) { return <label className="check"><span>{label}</span><input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} /></label> }
function Info({label, value}: {label: string; value: string}) { return <div className="info"><span>{label}</span><b>{value}</b></div> }
function EdgeSelector({label, value, labels, onChange}: {label: string; value: GifExportOptions['coordinateEdges']; labels: Record<GifExportOptions['coordinateEdges'], string>; onChange: (value: GifExportOptions['coordinateEdges']) => void}) {
  const options: GifExportOptions['coordinateEdges'][] = ['all', 'top-left', 'top-right', 'bottom-left', 'bottom-right']
  return <fieldset className="edge-selector"><legend>{label}</legend><div>{options.map(option => <label key={option} title={labels[option]}><input type="radio" name="coordinate-edges" value={option} checked={value === option} onChange={() => onChange(option)} /><span className={`edge-icon ${option}`} aria-hidden="true" /><small>{labels[option]}</small></label>)}</div></fieldset>
}
