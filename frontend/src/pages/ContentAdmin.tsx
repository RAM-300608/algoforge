import { useEffect, useRef, useState } from 'react'
import { api } from '../data/api'

const templates = {
  algorithms: { name: 'Shell sort', kind: 'Sorting', about: 'Insertion sort over shrinking gaps.', code: 'for each gap:\n  insertion sort items that far apart', best: 'n log n', average: 'depends on gaps', worst: 'n²', space: '1', use: 'Medium-sized lists.', link: '/visualizer?a=insertion' },
  questions: { topic: 'Sorting', question: 'Your question?', options: ['First', 'Second'], answer: 0, why: 'Explain the answer.' },
  problems: { title: 'Largest number', level: 'Easy', text: 'Return the largest number in a non-empty list.', params: 'nums', tests: [{ args: [[1, 5, 2]], expected: 5, hidden: false }, { args: [[-4, -9]], expected: -4, hidden: true }] },
}
type Kind = keyof typeof templates
type Item = { id: number; title?: string; question?: string; name?: string }
const pretty = (x: unknown) => JSON.stringify(x, null, 2)

export default function ContentAdmin() {
  const [kind, setKind] = useState<Kind>('questions'), [items, setItems] = useState<Item[]>([])
  const [editing, setEditing] = useState<number | null>(null), [text, setText] = useState(pretty(templates.questions))
  const [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  const current = useRef(kind) // ignore late replies for a type that is no longer selected
  const load = async (k: Kind) => { const rows = await api(`/admin/content/${k}`); if (k === current.current) setItems(rows) }
  const fresh = (k: Kind) => { setEditing(null); setText(pretty(templates[k])) }
  useEffect(() => { current.current = kind; setItems([]); fresh(kind); setNote(''); load(kind).catch(e => setNote(e.message)) }, [kind])
  const send = async (path: string, body: unknown, done: string) => {
    setBusy(true); setNote('')
    try { await api(path, body); await load(kind); fresh(kind); setNote(done) }
    catch (e) { setNote((e as Error).message) }
    setBusy(false)
  }
  const save = () => {
    let body
    try { body = JSON.parse(text) } catch { return setNote('That isn’t valid JSON. Check the commas and quotes.') }
    send(`/admin/content/${kind}${editing === null ? '' : `/${editing}`}`, body, 'Saved.')
  }
  return (<section className="card space-y-3">
    <h2>Manage content</h2>
    <select className="field" aria-label="Content type" disabled={busy} value={kind} onChange={e => setKind(e.target.value as Kind)}><option value="algorithms">Library algorithms</option><option value="questions">Quiz questions</option><option value="problems">Practice problems</option></select>
    <ul>{items.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 border-t border-line py-2"><span>{item.title ?? item.question ?? item.name}</span>
      <span className="flex gap-2">
        <button className="ghost" disabled={busy} onClick={() => { const { id, ...rest } = item; setEditing(id); setText(pretty(rest)) }}>Edit</button>
        <button className="ghost" disabled={busy} onClick={() => send(`/admin/content/${kind}/${item.id}/delete`, {}, 'Deleted.')}>Delete</button>
      </span></li>)}</ul>
    <label className="block">{editing === null ? 'New item' : 'Editing item'}<textarea className="field block w-full font-mono text-sm" rows={12} value={text} onChange={e => setText(e.target.value)} /></label>
    <div className="flex gap-3"><button className="btn" disabled={busy} onClick={save}>Save</button><button className="ghost" disabled={busy} onClick={() => fresh(kind)}>Start a new one</button></div>
    {note && <p role="status" className="text-soft">{note}</p>}
  </section>)
}
