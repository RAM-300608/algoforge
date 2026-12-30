import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { bellmanFord, floydWarshall, kruskal, prim, topological } from '../data/graphs'

export default function Graphs() {
  const [text, setText] = useState('A-B:4, A-C:1, C-B:2, B-D:5, C-D:8, D-E:3'), [params] = useSearchParams(), [mode, setMode] = useState(params.get('mode') ?? 'BFS'), [step, setStep] = useState(0)
  const parts = text.split(',').map(s => s.trim()).filter(Boolean)
  const edges = parts.flatMap(s => { const m = s.match(/^(\w{1,3})-(\w{1,3})(?::(-?\d+))?$/); return m ? [{ a: m[1], b: m[2], w: Number(m[3] ?? 1) }] : [] })
  const nodes = [...new Set(edges.flatMap(e => [e.a, e.b]))]
  const next = (n: string) => edges.flatMap(e => e.a === n ? [[e.b, e.w] as const] : e.b === n ? [[e.a, e.w] as const] : [])
  const order: string[] = [], dist: Record<string, number> = { [nodes[0]]: 0 }
  const tree = mode === 'Kruskal' ? kruskal(edges) : mode === 'Prim' && nodes.length ? prim(edges, nodes[0]) : null
  const sorted = mode === 'Topological sort' ? topological(edges) : null
  if (tree) tree.forEach(e => order.push(`${e.a}-${e.b}`))
  else if (mode === 'Topological sort') order.push(...(sorted ?? []))
  else if (mode === 'Bellman-Ford' || mode === 'Floyd-Warshall' || (mode === 'Dijkstra' && edges.some(e => e.w < 0))) {}
  else if (mode === 'DFS') { const visit = (n: string) => { if (order.includes(n)) return; order.push(n); next(n).forEach(([m]) => visit(m)) }; if (nodes.length) visit(nodes[0]) }
  else if (mode === 'BFS') { const q = nodes.slice(0, 1); while (q.length) { const n = q.shift()!; if (order.includes(n)) continue; order.push(n); next(n).forEach(([m]) => q.push(m)) } }
  else for (;;) { // Dijkstra: always settle the closest unvisited node
    const n = Object.keys(dist).filter(k => !order.includes(k)).sort((x, y) => dist[x] - dist[y])[0]
    if (n === undefined) break
    order.push(n); next(n).forEach(([m, w]) => { if (dist[n] + w < (dist[m] ?? Infinity)) dist[m] = dist[n] + w })
  }
  const bf = mode === 'Bellman-Ford' && nodes.length ? bellmanFord(edges, nodes[0]) : null
  const all = mode === 'Floyd-Warshall' ? floydWarshall(edges, nodes) : null
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    if (step >= order.length) return setPlaying(false)
    const t = setTimeout(() => setStep(step + 1), 800)
    return () => clearTimeout(t)
  }, [playing, step, order.length])
  const pos = (n: string) => { const t = nodes.indexOf(n) / nodes.length * Math.PI * 2; return [200 + 140 * Math.cos(t), 170 + 130 * Math.sin(t)] }
  const seen = order.slice(0, step)
  return (<>
    <h1>Graph explorer</h1>
    <p className="text-dim">Write edges like A-B:4. BFS and DFS ignore them. Topological sort, Bellman-Ford and Floyd-Warshall read A-B as A to B, marked by a dot near B. Other modes treat edges as two-way.</p>
    <input className="field w-full" aria-label="Edges" value={text} onChange={e => { setText(e.target.value); setStep(0) }} />
    {edges.length !== parts.length && <p role="alert" className="text-red-400">Some edges aren’t in the A-B:4 format, so they are skipped.</p>}
    <div className="flex flex-wrap gap-3">
      <select className="field" aria-label="Algorithm" value={mode} onChange={e => { setMode(e.target.value); setStep(0) }}><option>BFS</option><option>DFS</option><option>Dijkstra</option><option>Prim</option><option>Kruskal</option><option>Topological sort</option><option>Bellman-Ford</option><option>Floyd-Warshall</option></select>
      <button className="btn" onClick={() => { if (step >= order.length) setStep(0); setPlaying(!playing) }}>{playing ? 'Pause' : 'Play'}</button>
      <button className="ghost" disabled={step >= order.length} onClick={() => setStep(step + 1)}>Next step</button>
      <button className="ghost" disabled={!step} onClick={() => setStep(step - 1)}>Previous</button>
      <button className="ghost" onClick={() => setStep(0)}>Reset</button>
    </div>
    <div className="card"><svg viewBox="0 0 400 340" className="w-full max-w-xl mx-auto">
      {edges.map((e, i) => { const [x, y] = pos(e.a), [u, v] = pos(e.b); return <g key={i}><line x1={x} y1={y} x2={u} y2={v} stroke={seen.includes(`${e.a}-${e.b}`) ? '#4DB6AC' : '#C66B91'} strokeWidth={seen.includes(`${e.a}-${e.b}`) ? 4 : 1} />{['Topological sort', 'Bellman-Ford', 'Floyd-Warshall'].includes(mode) && <circle cx={x + (u - x) * 0.78} cy={y + (v - y) * 0.78} r={4} fill="#F4B6C9" />}{!['BFS', 'DFS', 'Topological sort'].includes(mode) && <text x={(x + u) / 2} y={(y + v) / 2} fill="#A99DA5" fontSize={12}>{e.w}</text>}</g> })}
      {nodes.map(n => { const [x, y] = pos(n); return <g key={n}><circle cx={x} cy={y} r={18} fill={seen.includes(n) ? '#E88EAF' : '#292027'} stroke="#F4B6C9" /><text x={x} y={y + 5} textAnchor="middle" fill={seen.includes(n) ? '#101012' : '#F3EDF0'}>{n}</text></g> })}
    </svg></div>
    {mode === 'Topological sort' && !sorted && <p role="alert">This graph has a cycle, so no topological order exists.</p>}
    <p className="font-mono">{tree ? 'Chosen edges' : 'Visited'}: {seen.map(n => mode === 'Dijkstra' ? `${n} (${dist[n]})` : n).join(', ') || 'none yet'}</p>
    {mode === 'Dijkstra' && edges.some(e => e.w < 0) && <p role="alert">Dijkstra can’t handle negative weights. Try Bellman-Ford.</p>}
    {mode === 'Bellman-Ford' && <p className="card">{bf ? nodes.map(n => `${n}: ${bf[n] ?? 'unreachable'}`).join(', ') : 'A negative cycle can be reached, so there is no shortest path.'}</p>}
    {mode === 'Floyd-Warshall' && (all ? <div className="card overflow-x-auto"><table className="font-mono"><thead><tr><th>from / to</th>{nodes.map(n => <th key={n} className="p-2">{n}</th>)}</tr></thead>
      <tbody>{all.map((row, i) => <tr key={i}><th>{nodes[i]}</th>{row.map((d, j) => <td key={j} className="p-2">{d === Infinity ? '∞' : d}</td>)}</tr>)}</tbody></table></div> : <p role="alert">This graph has a negative cycle.</p>)}
  </>)
}
