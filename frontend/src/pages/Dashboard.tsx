import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { topics } from '../data/topics'
import { algorithms } from '../data/algorithms'
import { getActivity } from '../data/store'

export default function Dashboard() {
  const acts = getActivity()
  const seen = new Set(acts.map(a => a.id))
  const next = algorithms.find(a => !seen.has(a.id))
  const hour = new Date().getHours()
  const stats = [['Algorithms explored', `${seen.size} of ${algorithms.length + topics.length}`], ['Visualizations started', acts.filter(a => a.kind === 'run').length], ['Benchmarks run', acts.filter(a => a.kind === 'bench').length]]
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), actions: acts.filter(a => new Date(a.at).toDateString() === d.toDateString()).length }
  })
  const groups = ['Sorting', 'Searching', 'Graphs', 'Trees'].map(k => [k, [...algorithms, ...topics].filter(a => a.kind === k).length] as const)
  return (<>
    <header className="space-y-3">
      <h1>{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}. Let’s untangle something.</h1>
      <p className="text-dim">One small step at a time is plenty. Watch it move, then measure it.</p>
      <Link className="btn" to={next ? `/library/${next.id}` : '/library'}>{next ? `Try ${next.name.toLowerCase()}` : 'Revisit the library'}</Link>
    </header>
    <div className="grid sm:grid-cols-3 gap-4">{stats.map(([l, v]) => <div className="card" key={l}><p className="text-dim">{l}</p><p className="text-3xl text-pink font-extrabold">{v}</p></div>)}</div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">{groups.map(([k, n]) => <Link className="card hover:border-rose" key={k} to={`/library?kind=${k}`}><p className="font-bold">{k}</p><p className="text-dim">{n} topics</p></Link>)}</div>
    <section className="card"><h2>Your last seven days</h2><ResponsiveContainer width="100%" height={200}><BarChart data={days}><XAxis dataKey="day" stroke="#A99DA5" /><YAxis allowDecimals={false} stroke="#A99DA5" /><Tooltip cursor={false} contentStyle={{ background: '#292027' }} /><Bar dataKey="actions" fill="#E88EAF" /></BarChart></ResponsiveContainer></section>
    <section className="card"><h2>Recent activity</h2>
      {acts.length === 0 ? <p className="text-dim">Nothing here yet. Open an algorithm and it will show up.</p> :
        <ul className="space-y-2">{acts.slice(0, 6).map((a, i) => <li key={i} className="flex justify-between gap-3"><Link to={`/library/${a.id}`}>{a.text}</Link><span className="text-dim text-sm">{new Date(a.at).toLocaleString()}</span></li>)}</ul>}
    </section>
  </>)
}
