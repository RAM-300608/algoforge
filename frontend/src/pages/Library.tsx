import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { algorithms, O } from '../data/algorithms'
import { api } from '../data/api'
import { log } from '../data/store'
import { topics } from '../data/topics'

const builtIn = [...algorithms.map(a => ({ ...a, link: `/visualizer?a=${a.id}` })), ...topics]

const hard = ['dijkstra', 'bellman', 'floyd', 'avl', 'knapsack', 'lcs']
const easy = ['bubble', 'selection', 'insertion', 'linear', 'binary', 'inorder', 'preorder', 'postorder', 'fibonacci']
const difficulty = (id: string) => hard.includes(id) ? 'Hard' : easy.includes(id) ? 'Easy' : id.startsWith('db-') ? 'Added' : 'Medium'

// Built-in entries plus any an admin added on the server.
function useEntries() {
  const [all, setAll] = useState(builtIn), [loaded, setLoaded] = useState(false)
  useEffect(() => {
    api('/content/algorithms').then((rows: ((typeof builtIn)[number] & { id: number | string })[]) =>
      setAll([...builtIn, ...rows.map(r => ({ ...r, id: `db-${r.id}` }))])).catch(() => {}).finally(() => setLoaded(true))
  }, [])
  return { all, loaded }
}

export function Library() {
  const { all: every } = useEntries()
  const [params] = useSearchParams()
  const [q, setQ] = useState(''), [kind, setKind] = useState(params.get('kind') ?? 'All')
  const list = every.filter(a => (kind === 'All' || a.kind === kind || (kind === 'Greedy' && ['dijkstra', 'prim', 'kruskal'].includes(a.id)) || (kind === 'Divide and conquer' && ['merge', 'quick', 'binary'].includes(a.id))) && a.name.toLowerCase().includes(q.toLowerCase()))
  return (<>
    <h1>Algorithm library</h1>
    <div className="flex gap-3 flex-wrap">
      <input className="field" aria-label="Search algorithms" placeholder="Search by name" value={q} onChange={e => setQ(e.target.value)} />
      <select className="field" aria-label="Category" value={kind} onChange={e => setKind(e.target.value)}><option>All</option><option>Sorting</option><option>Searching</option><option>Graphs</option><option>Trees</option><option>Greedy</option><option>Dynamic programming</option><option>Divide and conquer</option></select>
    </div>
    {!list.length && <p className="text-dim">No match. Try a shorter word.</p>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(a =>
      <div className="card space-y-3" key={a.id}><p className="label">{difficulty(a.id)}</p><h2>{a.name}</h2><p className="text-dim text-sm">{a.about}</p><p className="font-mono text-soft">{O(a.average)}</p>
        <div className="flex gap-2"><Link className="ghost" to={`/library/${a.id}`}>Read</Link><Link className="btn" to={a.link}>Visualize</Link></div></div>)}
    </div>
  </>)
}

export function Detail() {
  const { all, loaded } = useEntries()
  const { id } = useParams()
  const a = all.find(x => x.id === id)
  useEffect(() => { if (a) log({ kind: 'view', id: a.id, text: `Read about ${a.name.toLowerCase()}` }) }, [a])
  if (!a && !loaded) return <p>Loading…</p>
  if (!a) return <p>We couldn’t find that algorithm. <Link className="text-pink" to="/library">Back to the library</Link></p>
  return (<>
    <h1>{a.name}</h1><p className="max-w-prose">{a.about}</p>
    <pre className="card font-mono text-sm overflow-x-auto">{a.code}</pre>
    <div className="card grid grid-cols-2 sm:grid-cols-4 gap-3">{([['Best', a.best], ['Average', a.average], ['Worst', a.worst], ['Extra space', a.space]]).map(([l, v]) => <div key={l}><p className="text-dim text-sm">{l}</p><p className="font-mono text-soft">{O(v)}</p></div>)}</div>
    <p><b>Where it helps:</b> {a.use}</p>
    <Link className="btn" to={a.link}>Visualize</Link>
  </>)
}
