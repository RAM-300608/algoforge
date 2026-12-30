import { useState } from 'react'

const size = 7
const hash = (n: number) => ((n % size) + size) % size

export default function HashTable() {
  const [buckets, setBuckets] = useState<number[][]>(() => Array.from({ length: size }, () => []))
  const [text, setText] = useState(''), [active, setActive] = useState(-1), [note, setNote] = useState('Add a key to begin.')
  const act = (op: 'insert'|'delete'|'search') => {
    const key = Number(text)
    if (text === '' || !Number.isInteger(key)) return setNote('Enter a whole number.')
    const i = hash(key), found = buckets[i].includes(key)
    setActive(i)
    const lead = `${key} mod ${size} = ${i}. `
    if (op === 'search') return setNote(lead + (found ? 'Found it in that bucket.' : 'It isn’t in that bucket.'))
    if (op === 'insert' && (found || buckets[i].length >= 6)) return setNote(lead + (found ? 'That key is already stored.' : 'This bucket is full in the demo.'))
    if (op === 'delete' && !found) return setNote(lead + 'Nothing to delete.')
    setBuckets(buckets.map((b, j) => j !== i ? b : op === 'insert' ? [...b, key] : b.filter(x => x !== key)))
    setNote(lead + (op === 'insert' ? buckets[i].length ? 'Collision, so it joins the chain.' : 'Stored in an empty bucket.' : 'Deleted.'))
  }
  return (<>
    <h1>Hash table</h1>
    <p className="text-dim">Seven buckets, with chaining for collisions. Average lookup is O(1), worst case O(n).</p>
    <div className="flex flex-wrap gap-3">
      <input className="field w-32" type="number" aria-label="Key" value={text} onChange={e => setText(e.target.value)} />
      <button className="btn" onClick={() => act('insert')}>Insert</button><button className="ghost" onClick={() => act('delete')}>Delete</button><button className="ghost" onClick={() => act('search')}>Search</button>
    </div>
    <p aria-live="polite">{note}</p>
    <div className="card space-y-2 font-mono">{buckets.map((b, i) => <div key={i} className={`flex flex-wrap items-center gap-2 rounded-xl p-2 ${active === i ? 'bg-muted' : ''}`}><b className="w-6 text-pink">{i}</b>{b.map(k => <span key={k} className="border border-pink rounded-lg px-3 py-1">{k}</span>)}{!b.length && <span className="text-dim">empty</span>}</div>)}</div>
  </>)
}
