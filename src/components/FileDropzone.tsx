import {useRef, useState} from 'react'
import {FileUp} from 'lucide-react'

const LIMIT = 10 * 1024 * 1024

export function FileDropzone({onText, openLabel = '打开 SGF', dropLabel = '或拖放棋谱到这里'}: {onText: (text: string, filename: string) => void; openLabel?: string; dropLabel?: string}) {
  const input = useRef<HTMLInputElement>(null), [dragging, setDragging] = useState(false)
  const load = async (file?: File) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.sgf')) throw new Error('请选择 .sgf 文件。')
    if (file.size > LIMIT) throw new Error('SGF 文件超过 10 MB。')
    const bytes = new Uint8Array(await file.arrayBuffer())
    let text: string
    try { text = new TextDecoder('utf-8', {fatal: true}).decode(bytes) } catch { throw new Error('文件不是有效的 UTF-8 编码，无法安全解码。') }
    onText(text, file.name)
  }
  const safelyLoad = (file?: File) => load(file).catch(error => onText('', error instanceof Error ? `!${error.message}` : '!读取失败'))
  return <div className={`dropzone ${dragging ? 'dragging' : ''}`} data-dropzone onDragOver={event => {event.preventDefault(); setDragging(true)}} onDragLeave={() => setDragging(false)} onDrop={event => {event.preventDefault(); setDragging(false); void safelyLoad(event.dataTransfer.files[0])}}>
    <input ref={input} hidden type="file" accept=".sgf,application/x-go-sgf" onChange={event => void safelyLoad(event.target.files?.[0])} />
    <button className="open-button icon-button" onClick={() => input.current?.click()}><FileUp size={18} /> {openLabel}</button>
    <span>{dropLabel}</span>
  </div>
}
