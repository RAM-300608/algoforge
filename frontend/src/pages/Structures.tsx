import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { avlInsert, height, insert, Node, traverse } from '../data/trees'

type Kind = 'Array'|'Stack'|'Queue'|'Binary search tree'|'Min heap'|'Max heap'|'AVL tree'|'Binary tree'
export function Tree({ node, x, y, gap, seen = [] }: { node: Node; x: number; y: number; gap: number; seen?: number[] }) {
  return <g>{[node.l, node.r].map((c, i) => c && <g key={i}><line x1={x} y1={y} x2={x + (i ? gap : -gap)} y2={y + 55} stroke="#C66B91" /><Tree node={c} x={x + (i ? gap : -gap)} y={y + 55} gap={Math.max(gap / 2, 18)} seen={seen} /></g>)}
    <circle cx={x} cy={y} r={15} fill={seen.includes(node.v) ? '#C66B91' : '#292027'} stroke="#E88EAF" /><text x={x} y={y + 4} textAnchor="middle" fill="#F3EDF0" fontSize={11}>{node.v}</text></g>
}

export default function Structures() {
  const [params] = useSearchParams()
  const [index, setIndex] = useState(0)
  const [kind, setKind] = useState<Kind>((params.get('kind') as Kind) ?? 'Stack'), [items, setItems] = useState<number[]>([]), [text, setText] = useState(''), [note, setNote] = useState('Add a number to begin.')
  const tree = items.reduce<Node | undefined>(kind === 'AVL tree' ? avlInsert : insert, undefined)
  const binary = kind === 'Binary tree', isTree = binary || kind === 'Binary search tree' || kind === 'AVL tree', isHeap = kind.endsWith('heap')
  const above = (a: number, b: number) => kind === 'Max heap' ? a > b : a < b
  const value = Number(text), valid = text !== '' && Number.isInteger(value) && Math.abs(value) < 1000
  const heapTree = (i: number): Node | undefined => i < items.length ? { v: items[i], l: heapTree(2 * i + 1), r: heapTree(2 * i + 2) } : undefined
  const add = () => {
    if (!valid) return setNote('Enter a whole number between -999 and 999.')
    if (items.length >= 15) return setNote('That’s 15 items. Remove one first.')
    if (isTree && !binary && items.includes(value)) return setNote(`${value} is already in the tree.`)
    const next = [...items, value]
    if (kind === 'Array') {
      if (!Number.isInteger(index) || index < 0 || index > items.length) return setNote(`Choose an index from 0 to ${items.length}.`)
      next.pop(); next.splice(index, 0, value)
    }
    if (isHeap) for (let i = next.length - 1, p = (i - 1) >> 1; i > 0 && above(next[i], next[p]); i = p, p = (i - 1) >> 1) [next[i], next[p]] = [next[p], next[i]]
    setItems(next); setText(''); setNote(`Added ${value}.`)
  }
  const remove = () => {
    if (!items.length) return setNote('It’s already empty.')
    if (kind === 'Array') {
      if (!Number.isInteger(index) || index < 0 || index >= items.length) return setNote('There is no item at that index.')
      setItems(items.filter((_, i) => i !== index)); return setNote(`Deleted ${items[index]} at index ${index}.`)
    }
    if (isTree) {
      if (!valid || !items.includes(value)) return setNote('Type a number that is in the tree to delete it.')
      if (binary) { // the last node takes the deleted node's place
        const next = [...items], last = next.pop()!, i = items.indexOf(value)
        if (i < next.length) next[i] = last
        setItems(next); return setNote(`Deleted ${value}; the last node filled its place.`)
      }
      // Rebuilding in level order keeps the rest of the tree valid.
      const level: Node[] = [tree!], order: number[] = []
      while (level.length) { const n = level.shift()!; order.push(n.v); if (n.l) level.push(n.l); if (n.r) level.push(n.r) }
      setItems(order.filter(v => v !== value)); return setNote(`Deleted ${value} and rebuilt the tree.`)
    }
    const out = kind === 'Stack' ? items[items.length - 1] : items[0]
    let next = kind === 'Stack' ? items.slice(0, -1) : items.slice(1)
    if (isHeap && next.length) {
      next = [next[next.length - 1], ...next.slice(0, -1)]
      for (let i = 0; 2 * i + 1 < next.length;) {
        let c = 2 * i + 1
        if (c + 1 < next.length && above(next[c + 1], next[c])) c++
        if (!above(next[c], next[i])) break
        ;[next[i], next[c]] = [next[c], next[i]]; i = c
      }
    }
    setItems(next); setNote(`Removed ${out}.`)
  }
  const root = isHeap || binary ? heapTree(0) : tree
  return (<>
    <h1>Data structures</h1>
    <div className="flex flex-wrap gap-3">
      <select className="field" aria-label="Structure" value={kind} onChange={e => { setKind(e.target.value as Kind); setItems([]); setNote('Add a number to begin.') }}>{['Array','Stack','Queue','Binary search tree','Min heap','Max heap','AVL tree','Binary tree'].map(k => <option key={k}>{k}</option>)}</select>
      <input className="field w-28" type="number" aria-label="Value" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
      {kind === 'Array' && <label>Index <input type="number" min={0} className="field w-20" value={index} onChange={e => setIndex(+e.target.value)} /></label>}
      <button className="btn" onClick={add}>{kind === 'Stack' ? 'Push' : kind === 'Queue' ? 'Enqueue' : 'Insert'}</button>
      <button className="ghost" onClick={remove}>{kind === 'Stack' ? 'Pop' : kind === 'Queue' ? 'Dequeue' : isHeap ? kind === 'Max heap' ? 'Remove largest' : 'Remove smallest' : 'Delete'}</button>
      <button className="ghost" onClick={() => setNote(!valid ? 'Type a number to search for.' : items.includes(value) ? `${value} is in there.` : `${value} isn’t in there.`)}>Search</button>
    </div>
    {kind === 'Array' && <button className="ghost" onClick={() => setNote(items.length ? `Traversal: ${items.join(', ')}` : 'The array is empty.')}>Traverse</button>}
    <p aria-live="polite">{note}</p>
    <div className="card overflow-x-auto">{isTree || isHeap ? (root ? <svg viewBox={`-200 0 1040 ${height(root) * 55 + 20}`} className="w-full min-w-[520px]"><Tree node={root} x={320} y={25} gap={160} /></svg> : <p className="text-dim">Empty.</p>) :
      <div className="flex gap-2">{items.length ? items.map((v, i) => <span key={i} className="border border-pink rounded-xl px-4 py-3 font-mono">{v}</span>) : <p className="text-dim">Empty.</p>}</div>}</div>
    {kind === 'Array' && <p className="text-dim">Indexes start at 0, from the left.</p>}{kind === 'Stack' && <p className="text-dim">The top is on the right.</p>}{kind === 'Queue' && <p className="text-dim">The front is on the left.</p>}
    {isTree && <div className="font-mono">{(['pre', 'in', 'post'] as const).map(o => <p key={o}>{o}order: {traverse(root, o).join(', ')}</p>)}</div>}
  </>)
}
