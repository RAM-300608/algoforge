import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { api, getToken } from '../data/api'
import { log } from '../data/store'

type Row = { algorithm: string; n: number; [metric: string]: string | number }
const metrics = [['ms', 'Median time (ms)'], ['memory_kb', 'Peak extra memory (KB)'], ['comparisons', 'Comparisons'], ['swaps', 'Swaps'], ['writes', 'Array writes'], ['iterations', 'Inner loop iterations']]
const codes: Record<string, string> = { Random: 'random', Sorted: 'sorted', Reversed: 'reversed', 'Many duplicates': 'duplicates' }

export default function ServerBench({ ids, pattern }: { ids: string[]; pattern: string }) {
  const [rows, setRows] = useState<Row[]>([]), [runs, setRuns] = useState(5), [metric, setMetric] = useState('ms')
  const [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  type Past = { id: number; pattern: string; runs: number; at: string; rows: Row[] }
  const [past, setPast] = useState<Past[]>([])
  const loadPast = () => { if (getToken()) api('/benchmark/history').then(setPast).catch(e => setNote(e.message)) }
  useEffect(loadPast, [])
  const run = async () => {
    if (!getToken()) return setNote('Log in on the Account page to use Python measurements.')
    setBusy(true); setNote('')
    try {
      setRows(await api('/benchmark', { algorithms: ids, pattern: codes[pattern], runs }))
      loadPast()
      log({ kind: 'bench', id: ids[0], text: `Measured ${ids.join(', ')} in Python` })
    } catch (e) { setNote((e as Error).message) }
    setBusy(false)
  }
  const names = [...new Set(rows.map(r => r.algorithm))]
  const chart = [...new Set(rows.map(r => r.n))].map(n => ({ n, ...Object.fromEntries(rows.filter(r => r.n === n).map(r => [r.algorithm, r[metric]])) }))
  return (<section className="card space-y-3">
    <h2>Python measurements</h2>
    <p className="text-dim text-sm">Uses the algorithms and data pattern chosen above, on 100 to 10,000 items. Slow quadratic cases stop at 1,000. These are measurements on one machine, not Big-O proofs.</p>
    <div className="flex flex-wrap gap-3 items-center">
      <label>Runs <input type="number" min={1} max={10} className="field w-20" value={runs} onChange={e => setRuns(Math.min(10, Math.max(1, Math.round(+e.target.value))))} /></label>
      <button className="btn" disabled={busy} onClick={run}>{busy ? 'Measuring…' : 'Measure in Python'}</button>
      <select className="field" aria-label="Metric" value={metric} onChange={e => setMetric(e.target.value)}>{metrics.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    </div>
    {note && <p role="alert">{note}</p>}
    {rows.length > 0 && <>
      <ResponsiveContainer width="100%" height={260}><LineChart data={chart}><XAxis dataKey="n" stroke="#A99DA5" /><YAxis stroke="#A99DA5" width={80} /><Tooltip contentStyle={{ background: '#292027' }} /><Legend />
        {names.map((id, i) => <Line key={id} dataKey={id} stroke={['#E88EAF', '#4DB6AC', '#E5A84B'][i]} />)}</LineChart></ResponsiveContainer>
      <div className="overflow-x-auto"><table className="w-full text-sm font-mono text-left"><thead><tr><th>Algorithm</th><th>Size</th>{metrics.map(([k, l]) => <th key={k} className="p-1">{l}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.algorithm + r.n} className="border-t border-line"><td>{r.algorithm}</td><td>{r.n}</td>{metrics.map(([k]) => <td key={k} className="p-1">{r[k]}</td>)}</tr>)}</tbody></table></div>
    </>}
    {past.length > 0 && <div><h2>Your saved runs</h2><ul>{past.map(h => <li key={h.id} className="flex flex-wrap justify-between gap-2 border-t border-line py-2 text-sm">
      <span>{new Date(h.at).toLocaleString()}: {[...new Set(h.rows.map(r => r.algorithm))].join(', ')} on {h.pattern} data, {h.runs} runs</span>
      <button className="ghost" onClick={() => setRows(h.rows)}>View</button></li>)}</ul></div>}
  </section>)
}
