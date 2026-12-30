import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { algorithms } from '../data/algorithms'
import { topics } from '../data/topics'
import { problems } from '../data/problems'
import Logo from '../Logo'

const start = [62, 28, 85, 14, 47, 73, 36, 55]

function Preview() { // a real bubble sort, replayed from its events
  const [steps] = useState(() => [...algorithms[0].run([...start], 0)])
  const [at, setAt] = useState(0)
  useEffect(() => {
    const t = setInterval(() => { if (!document.documentElement.classList.contains('still')) setAt(n => (n + 1) % (steps.length + 4)) }, 450)
    return () => clearInterval(t)
  }, [steps])
  const bars = [...start]
  for (const s of steps.slice(0, at)) if (s.type === 'swap') [bars[s.i], bars[s.j!]] = [bars[s.j!], bars[s.i]]
  const now = steps[at - 1]
  return <div className="card"><p className="label">Live: bubble sort</p>
    <div className="h-56 flex items-end gap-2 my-4">{bars.map((v, i) => <div key={v} className="flex-1 rounded-t transition-all" style={{ height: `${v}%`, background: now && (now.i === i || now.j === i) ? '#E88EAF' : '#F3EDF055' }} />)}</div>
    <p className="font-mono text-sm text-dim">{now?.note ?? 'Sorted. Starting again.'}</p></div>
}

export default function Home() {
  return (<div className="px-5 md:px-14 py-5 space-y-24">
    <nav className="glass rounded-2xl px-5 py-3 flex flex-wrap justify-between items-center gap-3">
      <Logo /><span className="flex gap-5 text-dim"><Link to="/library">Library</Link><Link to="/editor">Code studio</Link><Link to="/practice">Practice</Link><Link to="/account">Sign in</Link></span></nav>
    <header className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-24 items-center lg:min-h-[calc(100vh-150px)]">
      <div className="space-y-6">
        <p className="label">An algorithm workshop</p>
        <p role="heading" aria-level={1} className="leading-none text-5xl md:text-7xl">
          <span className="block font-extrabold">Understand.</span><span className="block font-serif italic text-pink">Visualize.</span>
          <span className="block font-extralight tracking-widest">Experiment.</span><span className="block font-serif text-soft">Improve.</span></p>
        <p className="text-dim max-w-md">Watch an algorithm think, change its input, then measure what it cost. Take it at your own pace.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/library">Explore algorithms</Link><Link className="ghost glass" to="/playground">Start experimenting</Link></div>
      </div>
      <Preview />
    </header>
    <section className="grid md:grid-cols-[1fr_2fr] gap-8">
      <div><p className="label">What you can do</p><p className="font-serif text-3xl">Learn it by moving it.</p></div>
      <div className="glass rounded-3xl divide-y divide-line">{[['/visualizer', 'Step through', 'Play, pause and rewind sorting and searching.'], ['/lab', 'Measure', 'Compare runtime and operation counts on the same data.'], ['/practice', 'Practise', 'Solve problems and check your answers.']].map(([to, t, d]) =>
        <Link key={to} to={to} className="flex flex-wrap justify-between gap-2 p-5 hover:bg-muted/50"><b className="text-soft">{t}</b><span className="text-dim">{d}</span></Link>)}</div>
    </section>
    <section className="grid md:grid-cols-2 gap-8">
      <div><p className="label">Featured algorithms</p><div className="flex flex-wrap gap-3 mt-3">{['merge', 'quick', 'binary', 'dijkstra', 'avl'].map(id => <Link key={id} className="ghost glass" to={`/library/${id}`}>{[...algorithms, ...topics].find(a => a.id === id)!.name}</Link>)}</div></div>
      <div><p className="label">Featured data structures</p><div className="flex flex-wrap gap-3 mt-3">{['Stack', 'Queue', 'Binary search tree', 'Min heap'].map(k => <Link key={k} className="ghost glass" to={`/structures?kind=${k}`}>{k}</Link>)}</div></div>
    </section>
    <section className="flex flex-wrap gap-14">{([[algorithms.length + topics.length, 'library topics'], [algorithms.length, 'animated algorithms'], [problems.length, 'built-in problems']] as const).map(([n, l]) => <p key={l}><span className="block text-6xl font-extrabold text-pink">{n}</span><span className="label">{l}</span></p>)}</section>
    <footer className="border-t border-line py-6 pb-16 text-dim text-sm">AlgoForge. Understand, visualize, experiment, improve.</footer>
  </div>)
}
