import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { algorithms, needsSorted, randomArray } from '../data/algorithms'
import { log } from '../data/store'

export default function Visualizer() {
  const [params, setParams] = useSearchParams()
  const algo = algorithms.find(a => a.id === params.get('a')) ?? algorithms[0]
  const [input, setInput] = useState(() => {
    const given = (params.get('data') ?? '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0 && n < 1000)
    return given.length > 1 && given.length <= 30 ? given : randomArray(14)
  })
  const [text, setText] = useState(''), [error, setError] = useState('')
  const [target, setTarget] = useState(input[5] ?? input[0])
  const [size, setSize] = useState(14), [pattern, setPattern] = useState('Random')
  const [at, setAt] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(4)

  const start = useMemo(() => needsSorted(algo.id) ? [...input].sort((a, b) => a - b) : input, [algo, input])
  const steps = useMemo(() => [...algo.run([...start], target), { type: 'done' as const, i: -1, j: -1, value: 0, note: algo.kind === 'Sorting' ? 'All sorted.' : 'Search finished.' }], [algo, start, target])
  useEffect(() => { setAt(0); setPlaying(false) }, [steps])
  useEffect(() => {
    if (!playing) return
    if (at >= steps.length) { setPlaying(false); return }
    const t = setTimeout(() => setAt(at + 1), 900 / speed)
    return () => clearTimeout(t)
  }, [playing, at, steps, speed])

  // Rebuild the current picture by replaying events up to this step.
  const bars = [...start]
  let comparisons = 0, swaps = 0
  for (const s of steps.slice(0, at)) {
    if (s.type === 'compare') comparisons++
    if (s.type === 'swap') { swaps++; const j = s.j!; [bars[s.i], bars[j]] = [bars[j], bars[s.i]] }
    if (s.type === 'set') bars[s.i] = s.value!
  }
  const now = steps[at - 1]
  const color = (i: number) => now?.type === 'done' && algo.kind === 'Sorting' ? '#4DB6AC' : now?.type === 'found' && now.i === i ? '#4DB6AC' : now && (now.i === i || now.j === i) ? (now.type === 'compare' ? '#E5A84B' : '#E88EAF') : '#F3EDF0'
  const play = () => { if (at >= steps.length) setAt(0); if (at === 0 || at >= steps.length) log({ kind: 'run', id: algo.id, text: `Watched ${algo.name.toLowerCase()}` }); setPlaying(true) }
  const useCustom = () => {
    const nums = text.split(/[,\s]+/).filter(Boolean).map(Number)
    if (nums.length < 2 || nums.length > 30 || nums.some(n => !Number.isInteger(n) || n < 1 || n > 999)) return setError('Enter 2 to 30 whole numbers from 1 to 999, separated by commas.')
    setError(''); setInput(nums); setTarget(nums[0])
  }
  return (<>
    <h1>Visualizer</h1>
    <div className="flex flex-wrap gap-3 items-center">
      <select className="field" aria-label="Algorithm" value={algo.id} onChange={e => setParams({ a: e.target.value })}>{algorithms.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
      <button className="ghost" onClick={() => { const n = randomArray(size, pattern); setInput(n); setTarget(n[Math.floor(Math.random() * size)]); setError('') }}>Generate numbers</button>
      <select className="field" aria-label="Data pattern" value={pattern} onChange={e => setPattern(e.target.value)}>{['Random', 'Sorted', 'Reversed', 'Many duplicates'].map(p => <option key={p}>{p}</option>)}</select>
      <label>Size {size} <input type="range" min={5} max={30} value={size} onChange={e => setSize(+e.target.value)} className="accent-pink" /></label>
      <input className="field" aria-label="Your numbers" placeholder="Your numbers: 8, 3, 5" value={text} onChange={e => setText(e.target.value)} />
      <button className="ghost" onClick={useCustom}>Use these</button>
      {algo.kind === 'Searching' && <label>Find <input type="number" className="field w-24" value={target} onChange={e => setTarget(Number(e.target.value))} /></label>}
    </div>
    {error && <p role="alert" className="text-red-400">{error}</p>}
    {needsSorted(algo.id) && <p className="text-dim">This search needs sorted data, so we sorted your numbers first.</p>}
    <div className="card h-72 flex items-end gap-1">{bars.map((v, i) =>
      <div key={i} className="flex-1 min-w-0 h-full flex flex-col justify-end text-center text-[10px] font-mono"><span>{v}</span><div className="rounded-t transition-all" style={{ height: `${v / Math.max(...bars) * 90}%`, background: color(i) }} /></div>)}
    </div>
    <p className="card" aria-live="polite">{now?.note ?? 'Press play, or go one step at a time.'}</p>
    <div className="flex flex-wrap gap-3 items-center">
      <button className="btn" onClick={() => playing ? setPlaying(false) : play()}>{playing ? 'Pause' : 'Play'}</button>
      <button className="ghost" disabled={at === 0} onClick={() => { setPlaying(false); setAt(at - 1) }}>Previous</button>
      <button className="ghost" disabled={at >= steps.length} onClick={() => { setPlaying(false); setAt(at + 1) }}>Next</button>
      <button className="ghost" onClick={() => { setPlaying(false); setAt(0) }}>Reset</button>
      <label className="flex gap-2">Speed <input type="range" min={1} max={20} value={speed} onChange={e => setSpeed(+e.target.value)} className="accent-pink" /></label>
    </div>
    <p className="font-mono text-dim text-sm">Step {at} of {steps.length}, comparisons {comparisons}, swaps {swaps}</p>
  </>)
}
