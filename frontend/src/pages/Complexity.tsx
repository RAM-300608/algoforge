import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { algorithms, O } from '../data/algorithms'

const curves = [['O(1)', '#F3EDF0', () => 1], ['O(log n)', '#4DB6AC', Math.log2], ['O(n)', '#F4B6C9', (n: number) => n], ['O(n log n)', '#E88EAF', (n: number) => n * Math.log2(n)], ['O(n²)', '#E5A84B', (n: number) => n * n], ['O(2ⁿ)', '#f87171', (n: number) => 2 ** n]] as const

export default function Complexity() {
  const [max, setMax] = useState(16)
  const data = Array.from({ length: max }, (_, i) => ({ n: i + 1, ...Object.fromEntries(curves.map(([k, , f]) => [k, Math.round(f(i + 1) * 10) / 10])) }))
  return (<>
    <h1>Complexity</h1>
    <p className="max-w-prose text-dim">Big-O is an upper bound on growth, Big-Omega a lower bound, and Big-Theta means both match. They are separate from best and worst case, which describe which input you got.</p>
    <label className="flex gap-3">Input size up to {max}<input type="range" min={4} max={30} value={max} onChange={e => setMax(+e.target.value)} className="accent-pink" /></label>
    <div className="card"><ResponsiveContainer width="100%" height={320}><LineChart data={data}><XAxis dataKey="n" stroke="#A99DA5" /><YAxis scale="log" domain={[0.5, 'auto']} allowDataOverflow stroke="#A99DA5" width={80} /><Tooltip contentStyle={{ background: '#292027' }} /><Legend />
      {curves.map(([k, c]) => <Line key={k} dataKey={k} stroke={c} dot={false} />)}</LineChart></ResponsiveContainer><p className="text-dim text-sm">The vertical scale is logarithmic. log 1 is 0, so that point sits below the chart.</p></div>
    <div className="card overflow-x-auto"><table className="w-full text-left"><thead><tr>{['Algorithm','Best','Average','Worst','Space'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{algorithms.map(a => <tr key={a.id} className="border-t border-line"><td className="p-2">{a.name}</td>{[a.best, a.average, a.worst, a.space].map((v, i) => <td key={i} className="p-2 font-mono">{O(v)}</td>)}</tr>)}</tbody></table></div>
  </>)
}
