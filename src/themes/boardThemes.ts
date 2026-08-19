import type {BoardTheme} from './themeTypes'

function solid(color: string): BoardTheme['renderBackground'] {
  return (ctx, width, height) => { ctx.fillStyle = color; ctx.fillRect(0, 0, width, height) }
}

function wood(light: string, dark: string): BoardTheme['renderBackground'] {
  return (ctx, width, height) => {
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, light); gradient.addColorStop(1, dark)
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = .08; ctx.strokeStyle = '#5c351e'; ctx.lineWidth = 1
    for (let y = 7; y < height; y += 17) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(width * .3, y + 4, width * .7, y - 4, width, y + 2); ctx.stroke() }
    ctx.globalAlpha = 1
  }
}

function softGradient(from: string, to: string, accent?: string): BoardTheme['renderBackground'] {
  return (ctx, width, height) => {
    const gradient = ctx.createRadialGradient(width * .28, height * .2, 0, width * .5, height * .5, Math.max(width, height) * .75)
    gradient.addColorStop(0, from); gradient.addColorStop(1, to)
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height)
    if (accent) { ctx.save(); ctx.globalAlpha = .055; ctx.strokeStyle = accent; ctx.lineWidth = Math.max(1, width / 500); for (let x = 0; x < width; x += Math.max(12, width / 34)) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + width * .07, height); ctx.stroke() } ctx.restore() }
  }
}

export const boardThemes: BoardTheme[] = [
  {id: 'classic-wood', name: '经典榧木', renderBackground: wood('#eac276', '#c98e42'), gridColor: '#402711', starPointColor: '#302014', coordinateColor: '#4b311c'},
  {id: 'light-wood', name: '浅色木纹', renderBackground: wood('#f3ddb0', '#dfbc80'), gridColor: '#594529', starPointColor: '#44341f', coordinateColor: '#695538'},
  {id: 'paper', name: '棋谱纸', renderBackground: solid('#eee9da'), gridColor: '#5b584f', starPointColor: '#45433d', coordinateColor: '#5b584f'},
  {id: 'dark', name: '夜色', renderBackground: solid('#26352f'), gridColor: '#a9b9ae', starPointColor: '#d0ddd4', coordinateColor: '#c2d0c7'},
  {id: 'minimal', name: '极简', renderBackground: solid('#f5f5f1'), gridColor: '#74756f', starPointColor: '#565750', coordinateColor: '#686a63'},
  {id: 'bamboo', name: '青竹', renderBackground: softGradient('#dce8bd', '#aabd78', '#355c35'), gridColor: '#34472d', starPointColor: '#263721', coordinateColor: '#41553a'},
  {id: 'ink-wash', name: '水墨', renderBackground: softGradient('#f1f0eb', '#c9cdc9', '#303936'), gridColor: '#49514e', starPointColor: '#252b29', coordinateColor: '#505855'},
  {id: 'ocean', name: '海蓝', renderBackground: softGradient('#b9dce0', '#6fa9b2', '#edf8f7'), gridColor: '#214c58', starPointColor: '#173b45', coordinateColor: '#285866'},
  {id: 'rosewood', name: '紫檀', renderBackground: wood('#a96350', '#67372f'), gridColor: '#2e1715', starPointColor: '#1f100f', coordinateColor: '#f0cfad'},
]

export const getBoardTheme = (id: string) => boardThemes.find(theme => theme.id === id) ?? boardThemes[0]
