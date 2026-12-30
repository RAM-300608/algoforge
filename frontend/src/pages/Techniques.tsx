import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { activities, fibonacci, knapsack, lcs, Run } from '../data/techniques'

const examples: Record<string, [string, string]> = {
  fib: ['Fibonacci', '10'], knapsack: ['0/1 knapsack', '2,3,4 / 3,4,6 / 6'], lcs: ['Longest common subsequence', 'FLOWER / FORGE'], activity: ['Activity selection', '1-4, 3-5, 0-6, 5-7, 8-9, 5-9'],
}
function build(id: string, text: string): Run | null {
  const parts = text.split('/').map(s => s.trim()), nums = (s = '') => s.split(',').map(Number)
  const whole = (a: number[], max: number) => a.every(n => Number.isInteger(n) && n >= 0 && n <= max)
  if (id === 'fib') { const n = Number(text); return text && whole([n], 40) ? fibonacci(n) : null }
  if (id === 'knapsack') { const w = nums(parts[0]), v = nums(parts[1]), c = Number(parts[2]); return parts.length === 3 && w.length === v.length && w.length <= 8 && whole([...w, ...v], 100) && whole([c], 20) ? knapsack(w, v, c) : null }
  if (id === 'lcs') return parts.length === 2 && parts.every(p => p.length > 0 && p.length <= 12) ? lcs(parts[0], parts[1]) : null
  const list = text.split(',').map(s => s.trim().split('-').map(Number) as [number, number])
  return list.length <= 12 && list.every(a => a.length === 2 && whole(a, 99) && a[0] < a[1]) ? activities(list) : null
}

export default function Techniques() {
  const [params] = useSearchParams()
  const first = params.get('t') ?? 'fib'
  const [id, setId] = useState(examples[first] ? first : 'fib'), [text, setText] = useState(examples[id][1]), [at, setAt] = useState(0)
  const run = build(id, text)
  const shown = run?.steps.slice(0, at) ?? [], now = shown[shown.length - 1]
  const value = (r: number, c: number) => shown.find(s => s.r === r && s.c === c)?.value
  return (<>
    <h1>Greedy and dynamic programming</h1>
    <div className="flex flex-wrap gap-3">
      <select className="field" aria-label="Technique" value={id} onChange={e => { setId(e.target.value); setText(examples[e.target.value][1]); setAt(0) }}>{Object.entries(examples).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}</select>
      <input className="field flex-1" aria-label="Input" value={text} onChange={e => { setText(e.target.value); setAt(0) }} />
    </div>
    <p className="text-dim text-sm">Format: {id === 'knapsack' ? 'weights / values / capacity (up to 20)' : id === 'lcs' ? 'word / word, up to 12 letters each' : id === 'fib' ? 'a number from 0 to 40' : 'start-end pairs, up to 12'}.</p>
    {!run ? <p role="alert">That input doesn’t match the format.</p> : <>
      <div className="card overflow-x-auto"><table className="font-mono text-sm text-center"><thead><tr><th />{run.cols.map((c, i) => <th key={i} className="px-3 py-1">{c}</th>)}</tr></thead>
        <tbody>{run.rows.map((r, i) => <tr key={i}><th className="pr-3 text-left whitespace-nowrap">{r}</th>{run.cols.map((_, j) => <td key={j} className={`border border-line px-3 py-2 ${now?.r === i && now.c === j ? 'bg-pink text-bg' : ''}`}>{value(i, j) ?? '·'}</td>)}</tr>)}</tbody></table></div>
      <p className="card" aria-live="polite">{now?.note ?? 'Press Next to fill the first cell.'}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={at >= run.steps.length} onClick={() => setAt(at + 1)}>Next</button>
        <button className="ghost" disabled={!at} onClick={() => setAt(at - 1)}>Previous</button>
        <button className="ghost" onClick={() => setAt(run.steps.length)}>Finish</button>
        <button className="ghost" onClick={() => setAt(0)}>Reset</button>
      </div></>}
  </>)
}
