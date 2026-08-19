import type {StoneTheme} from './themeTypes'

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke()
}

export const stoneThemes: StoneTheme[] = [
  {id: 'classic-glossy', name: '经典亮面', renderStone(ctx, x, y, radius, color) {
    ctx.save(); ctx.shadowColor = '#0008'; ctx.shadowBlur = radius * .25; ctx.shadowOffsetY = radius * .12
    const g = ctx.createRadialGradient(x - radius * .35, y - radius * .4, radius * .05, x, y, radius)
    if (color === 1) { g.addColorStop(0, '#777'); g.addColorStop(.35, '#202020'); g.addColorStop(1, '#050505') }
    else { g.addColorStop(0, '#fff'); g.addColorStop(.65, '#eee'); g.addColorStop(1, '#aaa') }
    ctx.fillStyle = g; ctx.strokeStyle = color === 1 ? '#050505' : '#aaa'; ctx.lineWidth = Math.max(1, radius * .05); circle(ctx, x, y, radius); ctx.restore()
  }},
  {id: 'flat', name: '现代扁平', renderStone(ctx, x, y, radius, color) { ctx.fillStyle = color === 1 ? '#171817' : '#f7f5ed'; ctx.strokeStyle = color === 1 ? '#050505' : '#b9b7ae'; ctx.lineWidth = Math.max(1, radius * .06); circle(ctx, x, y, radius) }},
  {id: 'slate-shell', name: '蛤碁石', renderStone(ctx, x, y, radius, color) { ctx.fillStyle = color === 1 ? '#202728' : '#f5f1e7'; ctx.strokeStyle = color === 1 ? '#050708' : '#aca99e'; ctx.lineWidth = Math.max(1, radius * .05); circle(ctx, x, y, radius); ctx.save(); ctx.globalAlpha = .14; ctx.strokeStyle = color === 1 ? '#b7c5c6' : '#766f61'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x, y, radius * (.55 + i * .08), -.8, .8); ctx.stroke() } ctx.restore() }},
  {id: 'high-contrast', name: '高对比度', renderStone(ctx, x, y, radius, color) { ctx.fillStyle = color === 1 ? '#000' : '#fff'; ctx.strokeStyle = color === 1 ? '#fff' : '#000'; ctx.lineWidth = Math.max(1.5, radius * .1); circle(ctx, x, y, radius) }},
  {id: 'jade', name: '墨玉白玉', renderStone(ctx, x, y, radius, color) { const g = ctx.createRadialGradient(x - radius * .3, y - radius * .35, radius * .08, x, y, radius); if (color === 1) {g.addColorStop(0, '#416e61'); g.addColorStop(1, '#102e28')} else {g.addColorStop(0, '#fffde8'); g.addColorStop(1, '#d5cda5')} ctx.fillStyle = g; ctx.strokeStyle = color === 1 ? '#09201b' : '#aaa17b'; ctx.lineWidth = Math.max(1, radius * .055); circle(ctx, x, y, radius) }},
  {id: 'porcelain', name: '青花瓷', renderStone(ctx, x, y, radius, color) { ctx.fillStyle = color === 1 ? '#173e64' : '#f7f6ea'; ctx.strokeStyle = color === 1 ? '#9ec7df' : '#295f88'; ctx.lineWidth = Math.max(1.5, radius * .08); circle(ctx, x, y, radius); ctx.save(); ctx.globalAlpha = .32; ctx.strokeStyle = color === 1 ? '#d9f0fa' : '#4d7fa1'; ctx.lineWidth = Math.max(1, radius * .035); ctx.beginPath(); ctx.arc(x, y, radius * .7, .2, 2.5); ctx.stroke(); ctx.restore() }},
  {id: 'red-blue', name: '朱砂群青', renderStone(ctx, x, y, radius, color) { ctx.fillStyle = color === 1 ? '#bb3d32' : '#2e70ad'; ctx.strokeStyle = color === 1 ? '#681d18' : '#173e68'; ctx.lineWidth = Math.max(1.5, radius * .08); circle(ctx, x, y, radius) }},
]

export const getStoneTheme = (id: string) => stoneThemes.find(theme => theme.id === id) ?? stoneThemes[0]
