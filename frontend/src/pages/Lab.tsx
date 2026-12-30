import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { algorithms, needsSorted, randomArray } from '../data/algorithms'
import { log } from '../data/store'
import ServerBench from './ServerBench'

const sizes = [100, 500, 1000, 2000]
type Row = { n: number; [key: string]: number }

function measure(id: string, data: number[]) {
  const algo = algorithms.find(a => a.id === id)!
  const target = data[data.length - 1], input = needsSorted(id) ? [...data].sort((a, b) => a - b) : data
  const times: number[] = []
  let ops = 0
  for (let r = 0; r < 5; r++) {
    const copy = [...input]; ops = 0
    const t = performance.now()
    for (const s of algo.run(copy, target)) if (s.type === 'compare') ops++
    times.push(performance.now() - t)
  }
  return { time: +times.sort((a, b) => a - b)[2].toFixed(3), ops }
}

export default function Lab() {
  const [first, setFirst] = useState('bubble'), [second, setSecond] = useState('merge'), [pattern, setPattern] = useState('Random'), [third, setThird] = useState('')
  const [past, setPast] = useState<{ at: number; text: string }[]>(() => { try { return JSON.parse(localStorage.getItem('algoforge-bench') || '[]') } catch { return [] } })
  const [rows, setRows] = useState<Row[]>([]), [busy, setBusy] = useState(false), [shown, setShown] = useState<string[]>([])
  const run = () => {
    setBusy(true)
    setTimeout(() => { // let the button repaint before the heavy work
      const ids = [...new Set([first, second, third].filter(Boolean))]
      const results = sizes.map(n => {
        const data = randomArray(n, pattern), row: Row = { n } // same data for both
        ids.forEach(id => { const m = measure(id, data); row[`${id} ms`] = m.time; row[`${id} comparisons`] = m.ops })
        return row
      })
      setRows(results)
      const last = results[results.length - 1]
      const next = [{ at: Date.now(), text: `${pattern}, n=${last.n}: ${ids.map(id => `${id} ${last[`${id} ms`]} ms, ${last[`${id} comparisons`]} comparisons`).join('; ')}` }, ...past].slice(0, 20)
      setPast(next); try { localStorage.setItem('algoforge-bench', JSON.stringify(next)) } catch { /* storage blocked */ }
      setShown(ids); setBusy(false)
      log({ kind: 'bench', id: first, text: `Benchmarked ${ids.join(' and ')}` })
    }, 30)
  }
  const pick = (value: string, set: (v: string) => void, label: string) => <select className="field" aria-label={label} value={value} onChange={e => set(e.target.value)}>{algorithms.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
  return (<>
    <h1>Efficiency lab</h1>
    <p className="text-dim max-w-prose">All chosen algorithms get the same data. Times are the median of 5 runs in your browser and include the cost of recording each step, so compare trends rather than exact milliseconds.</p>
    <div className="flex flex-wrap gap-3">
      {pick(first, setFirst, 'First algorithm')}{pick(second, setSecond, 'Second algorithm')}
      <select className="field" aria-label="Third algorithm" value={third} onChange={e => setThird(e.target.value)}><option value="">No third</option>{algorithms.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
      <select className="field" aria-label="Data pattern" value={pattern} onChange={e => setPattern(e.target.value)}>{['Random', 'Sorted', 'Reversed', 'Many duplicates'].map(p => <option key={p}>{p}</option>)}</select>
      <button className="btn" disabled={busy} onClick={run}>{busy ? 'Measuring…' : 'Run benchmark'}</button>
    </div>
    {!rows.length ? <p className="card text-dim">No results yet. Choose two algorithms and run the benchmark.</p> :
      ['ms', 'comparisons'].map(metric => <section className="card" key={metric}><h2>{metric === 'ms' ? 'Median time (ms)' : 'Comparisons'} by input size</h2>
        <ResponsiveContainer width="100%" height={260}><LineChart data={rows}><XAxis dataKey="n" stroke="#A99DA5" /><YAxis stroke="#A99DA5" width={70} /><Tooltip contentStyle={{ background: '#292027', border: '1px solid #382B34' }} /><Legend />
          {shown.map((id, i) => <Line key={id} dataKey={`${id} ${metric}`} stroke={['#E88EAF', '#4DB6AC', '#E5A84B'][i]} strokeWidth={2} />)}
        </LineChart></ResponsiveContainer></section>)}
    {past.length > 0 && <section className="card"><h2>Benchmark history</h2><ul className="text-sm space-y-2">{past.map(h => <li key={h.at}><span className="text-dim">{new Date(h.at).toLocaleString()}</span> {h.text}</li>)}</ul></section>}
    <ServerBench ids={[...new Set([first, second, third].filter(Boolean))]} pattern={pattern} />
  </>)
}
