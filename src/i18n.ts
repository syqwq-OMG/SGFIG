export type Language = 'zh' | 'en' | 'ja' | 'ko'

const zh = {
  openSgf: '打开 SGF', dropFile: '或拖放棋谱到这里', privacy: 'SGF 文件仅在浏览器本地处理，不会上传。',
  welcomeTitle: 'SGF to GIF', welcomeBody: '打开或拖放 SGF 棋谱',
  game: '对局', gameNo: '第 {n} 局', black: '黑方', white: '白方', result: '结果', event: '赛事', date: '日期', gameInfo: '棋局信息',
  moves: '手', variations: '个变化', warnings: '条棋谱警告', visual: '视觉样式', board: '棋盘', stones: '棋子', moveNumbers: '手数',
  none: '不显示', lastOnly: '仅最后一手', all: '显示全部', coordinates: '显示坐标', coordinateStyle: '坐标样式', englishCoordinates: '英文坐标', chineseCoordinates: '中数坐标', coordinateEdges: '显示边缘', allEdges: '全部边缘', topLeft: '上边和左边', topRight: '上边和右边', bottomLeft: '下边和左边', bottomRight: '下边和右边', coordinateSize: '坐标字号', coordinateWeight: '坐标粗细', regular: '常规', medium: '中等', semibold: '半粗', bold: '粗体', home: '返回首页', lastMarker: '最后一手标记', naturalPlacement: '自然落子偏移', numberSize: '手数字号', previewSpeed: '预览每手',
  gifExport: 'GIF 导出', perMove: '每手 / 秒', firstFrame: '首帧 / 秒', finalFrame: '末帧 / 秒', resolution: '分辨率', exportPath: '导出路径', mainLine: '主变化', currentPath: '当前变化路径', loop: '循环播放',
  generate: '生成 GIF', generating: '正在生成 {current} / {total}', cancel: '取消', download: '下载 GIF', initial: '初始局面', gameStart: '棋局开始', pass: '停一手', captures: '提子 黑 {black} · 白 {white}',
  first: '初始局面', previous: '上一手', play: '播放', pause: '暂停', next: '下一手', last: '最后一手', speed: '自动播放速度', slow: '慢速', standard: '标准', fast: '快速', branch: '分支', variation: '变化 {n}', noBranches: '本局没有分支变化', language: '语言', exportFailed: 'GIF 生成失败。请尝试降低分辨率后重试。',
}
export type TranslationKey = keyof typeof zh

const en: Record<TranslationKey, string> = {
  openSgf: 'Open SGF', dropFile: 'or drop a game record here', privacy: 'SGF files are processed locally and are never uploaded.', welcomeTitle: 'SGF to GIF', welcomeBody: 'Open or drop an SGF game record',
  game: 'Game', gameNo: 'Game {n}', black: 'Black', white: 'White', result: 'Result', event: 'Event', date: 'Date', gameInfo: 'Game information', moves: 'moves', variations: 'variations', warnings: 'record warnings', visual: 'Appearance', board: 'Board', stones: 'Stones', moveNumbers: 'Move numbers', none: 'None', lastOnly: 'Latest only', all: 'All', coordinates: 'Show coordinates', coordinateStyle: 'Coordinate style', englishCoordinates: 'English coordinates', chineseCoordinates: 'Chinese + numeric', coordinateEdges: 'Coordinate edges', allEdges: 'All edges', topLeft: 'Top and left', topRight: 'Top and right', bottomLeft: 'Bottom and left', bottomRight: 'Bottom and right', coordinateSize: 'Coordinate size', coordinateWeight: 'Coordinate weight', regular: 'Regular', medium: 'Medium', semibold: 'Semibold', bold: 'Bold', home: 'Back to home', lastMarker: 'Last-move marker', naturalPlacement: 'Natural stone offset', numberSize: 'Number size', previewSpeed: 'Preview per move', gifExport: 'GIF export', perMove: 'Move / sec', firstFrame: 'First / sec', finalFrame: 'Final / sec', resolution: 'Resolution', exportPath: 'Export path', mainLine: 'Main line', currentPath: 'Current variation', loop: 'Loop forever', generate: 'Generate GIF', generating: 'Generating {current} / {total}', cancel: 'Cancel', download: 'Download GIF', initial: 'Initial position', gameStart: 'Game start', pass: 'Pass', captures: 'Captures B {black} · W {white}', first: 'First position', previous: 'Previous move', play: 'Play', pause: 'Pause', next: 'Next move', last: 'Last move', speed: 'Autoplay speed', slow: 'Slow', standard: 'Standard', fast: 'Fast', branch: 'Branch', variation: 'Variation {n}', noBranches: 'No variations in this game', language: 'Language', exportFailed: 'GIF generation failed. Try a lower resolution and retry.',
}
const ja: Record<TranslationKey, string> = {
  openSgf: 'SGFを開く', dropFile: 'または棋譜をドロップ', privacy: 'SGFファイルはブラウザ内で処理され、アップロードされません。', welcomeTitle: 'SGF to GIF', welcomeBody: 'SGF棋譜を開くかドロップ', game: '対局', gameNo: '第{n}局', black: '黒', white: '白', result: '結果', event: '大会', date: '日付', gameInfo: '対局情報', moves: '手', variations: '変化', warnings: '棋譜の警告', visual: '表示設定', board: '碁盤', stones: '碁石', moveNumbers: '手数表示', none: '表示しない', lastOnly: '最新のみ', all: 'すべて', coordinates: '座標を表示', coordinateStyle: '座標スタイル', englishCoordinates: '英字座標', chineseCoordinates: '漢数字＋数字', coordinateEdges: '表示する辺', allEdges: 'すべての辺', topLeft: '上と左', topRight: '上と右', bottomLeft: '下と左', bottomRight: '下と右', coordinateSize: '座標サイズ', coordinateWeight: '座標の太さ', regular: '標準', medium: '中', semibold: 'やや太い', bold: '太字', home: 'ホームに戻る', lastMarker: '最終手マーカー', naturalPlacement: '自然な石のずれ', numberSize: '数字サイズ', previewSpeed: 'プレビュー一手', gifExport: 'GIF書き出し', perMove: '一手 / 秒', firstFrame: '初期 / 秒', finalFrame: '最終 / 秒', resolution: '解像度', exportPath: '書き出す変化', mainLine: '本譜', currentPath: '現在の変化', loop: '繰り返し再生', generate: 'GIFを生成', generating: '生成中 {current} / {total}', cancel: 'キャンセル', download: 'GIFを保存', initial: '初期局面', gameStart: '対局開始', pass: 'パス', captures: 'アゲハマ 黒 {black}・白 {white}', first: '初期局面', previous: '一手戻る', play: '再生', pause: '一時停止', next: '一手進む', last: '最終手', speed: '自動再生速度', slow: '遅い', standard: '標準', fast: '速い', branch: '分岐', variation: '変化 {n}', noBranches: 'この対局に変化はありません', language: '言語', exportFailed: 'GIF生成に失敗しました。解像度を下げて再試行してください。',
}
const ko: Record<TranslationKey, string> = {
  openSgf: 'SGF 열기', dropFile: '또는 기보를 여기에 놓으세요', privacy: 'SGF 파일은 브라우저에서만 처리되며 업로드되지 않습니다.', welcomeTitle: 'SGF to GIF', welcomeBody: 'SGF 기보를 열거나 놓으세요', game: '대국', gameNo: '제 {n}국', black: '흑', white: '백', result: '결과', event: '대회', date: '날짜', gameInfo: '대국 정보', moves: '수', variations: '변화', warnings: '기보 경고', visual: '화면 설정', board: '바둑판', stones: '바둑돌', moveNumbers: '수순', none: '표시 안 함', lastOnly: '마지막 수만', all: '모두 표시', coordinates: '좌표 표시', coordinateStyle: '좌표 형식', englishCoordinates: '영문 좌표', chineseCoordinates: '한자＋숫자', coordinateEdges: '표시할 변', allEdges: '모든 변', topLeft: '위와 왼쪽', topRight: '위와 오른쪽', bottomLeft: '아래와 왼쪽', bottomRight: '아래와 오른쪽', coordinateSize: '좌표 크기', coordinateWeight: '좌표 굵기', regular: '보통', medium: '중간', semibold: '약간 굵게', bold: '굵게', home: '홈으로', lastMarker: '마지막 수 표시', naturalPlacement: '자연스러운 돌 위치', numberSize: '숫자 크기', previewSpeed: '미리보기 한 수', gifExport: 'GIF 내보내기', perMove: '한 수 / 초', firstFrame: '첫 장면 / 초', finalFrame: '마지막 / 초', resolution: '해상도', exportPath: '내보낼 경로', mainLine: '본선', currentPath: '현재 변화', loop: '반복 재생', generate: 'GIF 생성', generating: '생성 중 {current} / {total}', cancel: '취소', download: 'GIF 다운로드', initial: '초기 국면', gameStart: '대국 시작', pass: '착수 포기', captures: '잡은 돌 흑 {black} · 백 {white}', first: '처음', previous: '이전 수', play: '재생', pause: '일시정지', next: '다음 수', last: '마지막 수', speed: '자동 재생 속도', slow: '느리게', standard: '보통', fast: '빠르게', branch: '분기', variation: '변화 {n}', noBranches: '이 대국에는 변화가 없습니다', language: '언어', exportFailed: 'GIF 생성에 실패했습니다. 해상도를 낮추고 다시 시도하세요.',
}

export const translations = {zh, en, ja, ko}
export const languageNames: Record<Language, string> = {zh: '中文', en: 'English', ja: '日本語', ko: '한국어'}

export function translate(language: Language, key: TranslationKey, variables: Record<string, string | number> = {}): string {
  return translations[language][key].replace(/\{(\w+)\}/g, (_, name: string) => String(variables[name] ?? ''))
}

const localizedThemes: Record<Language, Record<string, string>> = {
  zh: {'classic-wood': '经典榧木', 'light-wood': '浅色木纹', paper: '棋谱纸', dark: '夜色', minimal: '极简', bamboo: '青竹', 'ink-wash': '水墨', ocean: '海蓝', rosewood: '紫檀', 'classic-glossy': '经典亮面', flat: '现代扁平', 'slate-shell': '蛤碁石', 'high-contrast': '高对比度', jade: '墨玉白玉', porcelain: '青花瓷', 'red-blue': '朱砂群青'},
  en: {'classic-wood': 'Classic wood', 'light-wood': 'Light wood', paper: 'Paper', dark: 'Dark', minimal: 'Minimal', bamboo: 'Bamboo', 'ink-wash': 'Ink wash', ocean: 'Ocean', rosewood: 'Rosewood', 'classic-glossy': 'Classic glossy', flat: 'Flat', 'slate-shell': 'Slate & shell', 'high-contrast': 'High contrast', jade: 'Black & white jade', porcelain: 'Blue porcelain', 'red-blue': 'Vermilion & blue'},
  ja: {'classic-wood': 'クラシック榧', 'light-wood': 'ライトウッド', paper: '棋譜紙', dark: 'ダーク', minimal: 'ミニマル', bamboo: '青竹', 'ink-wash': '水墨', ocean: '海色', rosewood: '紫檀', 'classic-glossy': 'クラシック光沢', flat: 'フラット', 'slate-shell': '那智黒・蛤', 'high-contrast': '高コントラスト', jade: '黒玉・白玉', porcelain: '青花磁器', 'red-blue': '朱・群青'},
  ko: {'classic-wood': '클래식 나무', 'light-wood': '밝은 나무', paper: '기보 종이', dark: '다크', minimal: '미니멀', bamboo: '청죽', 'ink-wash': '수묵', ocean: '바다', rosewood: '자단', 'classic-glossy': '클래식 광택', flat: '플랫', 'slate-shell': '오석과 조개', 'high-contrast': '고대비', jade: '흑옥과 백옥', porcelain: '청화백자', 'red-blue': '주홍과 군청'},
}

export const themeName = (language: Language, id: string, fallback: string) => localizedThemes[language][id] ?? fallback

export function localizeError(language: Language, message: string): string {
  if (language === 'zh') return message
  const size = message.match(/(\d+) × (\d+)/)
  if (message.includes('10 MB')) return language === 'ja' ? 'SGFファイルは10 MBを超えています。' : language === 'ko' ? 'SGF 파일이 10 MB를 초과합니다.' : 'The SGF file exceeds 10 MB.'
  if (message.includes('.sgf')) return language === 'ja' ? '.sgfファイルを選択してください。' : language === 'ko' ? '.sgf 파일을 선택하세요.' : 'Please select an .sgf file.'
  if (message.includes('UTF-8')) return language === 'ja' ? '有効なUTF-8ファイルではないため、安全に読み取れません。' : language === 'ko' ? '유효한 UTF-8 파일이 아니어서 안전하게 읽을 수 없습니다.' : 'The file is not valid UTF-8 and cannot be decoded safely.'
  if (message.includes('不是围棋')) return language === 'ja' ? 'このファイルは囲碁のGM[1]棋譜ではありません。' : language === 'ko' ? '이 파일은 바둑 GM[1] 기보가 아닙니다.' : 'This is not a Go GM[1] record.'
  if (message.includes('棋盘尺寸') && size) return language === 'ja' ? `未対応の盤面サイズです：${size[1]} × ${size[2]}。` : language === 'ko' ? `지원하지 않는 바둑판 크기입니다: ${size[1]} × ${size[2]}.` : `Unsupported board size: ${size[1]} × ${size[2]}.`
  if (message.includes('集合为空')) return language === 'ja' ? 'SGFコレクションが空です。' : language === 'ko' ? 'SGF 컬렉션이 비어 있습니다.' : 'The SGF collection is empty.'
  return language === 'ja' ? 'SGFを解析できません。ファイル形式を確認してください。' : language === 'ko' ? 'SGF를 분석할 수 없습니다. 파일 형식을 확인하세요.' : 'Could not parse this SGF. Check that the file is complete.'
}
