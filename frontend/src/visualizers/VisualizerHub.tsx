import { Link, useSearchParams } from 'react-router-dom'
import Graphs from '../pages/Graphs'
import Visualizer from './Visualizer'
import TreeWalk from './TreeWalk'

export default function VisualizerHub() {
  const view = useSearchParams()[0].get('view') ?? 'arrays'
  return (<>
    <nav className="flex gap-2" aria-label="Visualizer type">{[['arrays', 'Sorting and searching'], ['graphs', 'Graphs'], ['trees', 'Trees']].map(([id, label]) =>
      <Link key={id} to={`/visualizer?view=${id}`} aria-current={view === id ? 'page' : undefined} className={view === id ? 'btn' : 'ghost'}>{label}</Link>)}</nav>
    {view === 'graphs' ? <Graphs /> : view === 'trees' ? <TreeWalk /> : <Visualizer />}
  </>)
}
