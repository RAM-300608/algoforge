import { useState } from 'react'

const kinds = ['Singly linked list', 'Doubly linked list', 'Circular linked list', 'Circular queue']
const size = 8

export default function Lists() {
  const [kind, setKind] = useState(kinds[0]), [items, setItems] = useState<number[]>([])
  const [slots, setSlots] = useState<(number | null)[]>(Array(size).fill(null)), [front, setFront] = useState(0), [count, setCount] = useState(0)
  const [text, setText] = useState(''), [note, setNote] = useState('Add a number to begin.')
  const queue = kind === 'Circular queue', value = Number(text), valid = text !== '' && Number.isInteger(value)
  const clear = () => { setItems([]); setSlots(Array(size).fill(null)); setFront(0); setCount(0); setNote('Add a number to begin.') }
  const add = (atHead: boolean) => {
    if (!valid) return setNote('Enter a whole number.')
    if (queue) {
      if (count === size) return setNote('The queue is full.')
      const rear = (front + count) % size
      setSlots(slots.map((s, i) => i === rear ? value : s)); setCount(count + 1); setNote(`Enqueued ${value} in slot ${rear}.`)
    } else {
      if (items.length === 12) return setNote('That’s 12 nodes. Delete one first.')
      setItems(atHead ? [value, ...items] : [...items, value]); setNote(`Inserted ${value} at the ${atHead ? 'head' : 'tail'}.`)
    }
    setText('')
  }
  const remove = () => {
    if (queue) {
      if (!count) return setNote('The queue is empty.')
      setNote(`Dequeued ${slots[front]} from slot ${front}.`); setSlots(slots.map((s, i) => i === front ? null : s)); setFront((front + 1) % size); setCount(count - 1)
    } else {
      const i = items.indexOf(value)
      if (!valid || i < 0) return setNote('Type a number that is in the list.')
      setItems(items.filter((_, j) => j !== i)); setNote(`Deleted the first ${value} and relinked its neighbours.`)
    }
  }
  const search = () => {
    const i = queue ? slots.indexOf(value) : items.indexOf(value)
    setNote(!valid || i < 0 ? 'Not found.' : `Found ${value} at ${queue ? 'slot' : 'position'} ${i}.`)
  }
  const arrow = kind === 'Doubly linked list' ? '⇄' : '→'
  return (<>
    <h1>Lists and circular queue</h1>
    <div className="flex flex-wrap gap-3">
      <select className="field" aria-label="Structure" value={kind} onChange={e => { setKind(e.target.value); clear() }}>{kinds.map(k => <option key={k}>{k}</option>)}</select>
      <input className="field w-28" type="number" aria-label="Value" value={text} onChange={e => setText(e.target.value)} />
      {!queue && <button className="ghost" onClick={() => add(true)}>Insert at head</button>}
      <button className="btn" onClick={() => add(false)}>{queue ? 'Enqueue' : 'Insert at tail'}</button>
      <button className="ghost" onClick={remove}>{queue ? 'Dequeue' : 'Delete'}</button>
      <button className="ghost" onClick={search}>Search</button>
      {!queue && <button className="ghost" onClick={() => setNote(items.length ? `Traversal: ${items.join(', ')}` : 'The list is empty.')}>Traverse</button>}
    </div>
    <p aria-live="polite">{note}</p>
    <div className="card flex flex-wrap items-center gap-2 font-mono">
      {queue ? slots.map((s, i) => <div key={i} className={`border rounded-xl w-16 py-2 text-center ${s === null ? 'border-line text-dim' : 'border-pink'}`}>{s ?? '·'}<div className="text-[10px] text-dim">{i}{count && i === front ? ' front' : ''}{count && i === (front + count - 1) % size ? ' rear' : ''}</div></div>)
        : !items.length ? <p className="text-dim">Empty.</p> : <>
          {items.map((v, i) => <span key={i} className="flex gap-2 items-center">{i > 0 && <span className="text-rose">{arrow}</span>}<span className="border border-pink rounded-xl px-4 py-3">{v}</span></span>)}
          <span className="text-dim">{kind === 'Circular linked list' ? `→ back to ${items[0]}` : '→ null'}</span></>}
    </div>
  </>)
}
