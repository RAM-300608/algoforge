import { useEffect, useState } from 'react'
import { avlInsert, height, insert, Node, traverse } from '../data/trees'
import { Tree } from '../pages/Structures'

export default function TreeWalk() {
  const [text, setText] = useState('50, 30, 70, 20, 40, 60, 80'), [kind, setKind] = useState('Search tree'), [order, setOrder] = useState<'pre'|'in'|'post'>('in')
  const [at, setAt] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(3)
  const numbers = text.split(/[,\s]+/).filter(Boolean).map(Number)
  const valid = numbers.length > 0 && numbers.length <= 15 && numbers.every(n => Number.isInteger(n) && Math.abs(n) < 1000)
  const root = valid ? numbers.reduce<Node | undefined>(kind === 'AVL tree' ? avlInsert : insert, undefined) : undefined
  const walk = traverse(root, order)
  const restart = () => { setAt(0); setPlaying(false) }
  useEffect(() => {
    if (!playing) return
    if (at >= walk.length) return setPlaying(false)
    const t = setTimeout(() => setAt(at + 1), 1500 / speed)
    return () => clearTimeout(t)
  }, [playing, at, speed, walk.length])
  return (<>
    <h1>Tree traversal</h1>
    <div className="flex flex-wrap gap-3">
      <input className="field flex-1" aria-label="Tree values" value={text} onChange={e => { setText(e.target.value); restart() }} />
      <select className="field" aria-label="Tree type" value={kind} onChange={e => { setKind(e.target.value); restart() }}><option>Search tree</option><option>AVL tree</option></select>
      <select className="field" aria-label="Traversal" value={order} onChange={e => { setOrder(e.target.value as 'in'); restart() }}><option value="pre">Preorder</option><option value="in">Inorder</option><option value="post">Postorder</option></select>
    </div>
    {!root ? <p role="alert">Enter 1 to 15 whole numbers from -999 to 999.</p> :
      <div className="card overflow-x-auto"><svg viewBox={`-200 0 1040 ${height(root) * 55 + 20}`} className="w-full min-w-[520px]"><Tree node={root} x={320} y={25} gap={160} seen={walk.slice(0, at)} /></svg></div>}
    <p className="font-mono" aria-live="polite">Visited: {walk.slice(0, at).join(', ') || 'none yet'}</p>
    <div className="flex flex-wrap gap-3 items-center">
      <button className="btn" onClick={() => { if (at >= walk.length) setAt(0); setPlaying(!playing) }}>{playing ? 'Pause' : 'Play'}</button>
      <button className="ghost" disabled={!at} onClick={() => { setPlaying(false); setAt(at - 1) }}>Previous</button>
      <button className="ghost" disabled={at >= walk.length} onClick={() => { setPlaying(false); setAt(at + 1) }}>Next</button>
      <button className="ghost" onClick={restart}>Reset</button>
      <label className="flex gap-2">Speed <input type="range" min={1} max={10} value={speed} onChange={e => setSpeed(+e.target.value)} className="accent-pink" /></label>
    </div>
  </>)
}
