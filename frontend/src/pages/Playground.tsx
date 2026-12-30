import { useState } from 'react'
import { Link } from 'react-router-dom'
import { algorithms, needsSorted, randomArray } from '../data/algorithms'

export default function Playground() {
  const [id, setId] = useState('bubble'), [size, setSize] = useState(20), [pattern, setPattern] = useState('Random')
  const [text, setText] = useState(() => randomArray(20).join(', ')), [target, setTarget] = useState(42)
  const [out, setOut] = useState('')
  const algo = algorithms.find(a => a.id === id)!
  const nums = text.split(/[,\s]+/).filter(Boolean).map(Number)
  const run = () => {
    if (!nums.length || nums.length > 2000 || nums.some(n => !Number.isInteger(n))) return setOut('Enter 1 to 2,000 whole numbers, separated by commas.')
    const data = needsSorted(id) ? [...nums].sort((a, b) => a - b) : [...nums]
    const count = { compare: 0, swap: 0, set: 0, found: 0, done: 0 }
    let position = -1
    const start = performance.now()
    for (const s of algo.run(data, target)) { count[s.type]++; if (s.type === 'found') position = s.i }
    const ms = (performance.now() - start).toFixed(2)
    const result = algo.kind === 'Sorting' ? `Result: ${data.join(', ')}` : position < 0 ? `${target} was not found.` : `${target} is at index ${position}${needsSorted(id) ? ' of the sorted data' : ''}.`
    setOut(`${result}\nComparisons: ${count.compare}\nSwaps: ${count.swap}\nWrites: ${count.set}\nTime: ${ms} ms`)
  }
  return (<>
    <h1>Playground</h1>
    <p className="text-dim">Try any data, then see what the algorithm did with it. For graphs, build your own edges in the <Link className="text-soft underline" to="/graphs">graph explorer</Link>.</p>
    <div className="flex flex-wrap gap-3 items-center">
      <select className="field" aria-label="Algorithm" value={id} onChange={e => { setId(e.target.value); setOut('') }}>{algorithms.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
      <select className="field" aria-label="Data pattern" value={pattern} onChange={e => setPattern(e.target.value)}>{['Random', 'Sorted', 'Reversed', 'Many duplicates'].map(p => <option key={p}>{p}</option>)}</select>
      <label>Size <input type="number" min={1} max={2000} className="field w-24" value={size} onChange={e => setSize(Math.min(2000, Math.max(1, Math.round(+e.target.value))))} /></label>
      <button className="ghost" onClick={() => { setText(randomArray(size, pattern).join(', ')); setOut('') }}>Generate</button>
      {algo.kind === 'Searching' && <label>Find <input type="number" className="field w-24" value={target} onChange={e => setTarget(+e.target.value)} /></label>}
    </div>
    <textarea className="field block w-full font-mono text-sm" rows={5} aria-label="Data" value={text} onChange={e => { setText(e.target.value); setOut('') }} />
    <div className="flex gap-3">
      <button className="btn" onClick={run}>Run</button>
      {nums.length > 1 && nums.length <= 30 && nums.every(n => Number.isInteger(n) && n > 0 && n < 1000) && <Link className="ghost" to={`/visualizer?a=${id}&data=${nums.join(',')}`}>Watch it step by step</Link>}
    </div>
    {out && <pre className="card font-mono text-sm whitespace-pre-wrap max-h-80 overflow-y-auto" aria-live="polite">{out}</pre>}
  </>)
}
