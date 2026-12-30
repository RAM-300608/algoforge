import { lazy, Suspense, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation, NavLink, Route, Routes, Link } from 'react-router-dom'
import { Home, BookOpen, Play, Gauge, Menu, PanelLeft, Hash, Table, FlaskConical, Layers, Share2, Sigma, HelpCircle, User, Code2, TrendingUp, Terminal, Link2 } from 'lucide-react'
const Dashboard = lazy(() => import('./pages/Dashboard'))
import { Library, Detail } from './pages/Library'
const Visualizer = lazy(() => import('./visualizers/VisualizerHub'))
const Lab = lazy(() => import('./pages/Lab'))
const Structures = lazy(() => import('./pages/Structures'))
const Graphs = lazy(() => import('./pages/Graphs'))
const Complexity = lazy(() => import('./pages/Complexity'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Account = lazy(() => import('./pages/Account'))
const Practice = lazy(() => import('./pages/Practice'))
const Progress = lazy(() => import('./pages/Progress'))
const Compiler = lazy(() => import('./pages/Compiler'))
const Lists = lazy(() => import('./pages/Lists'))
import TopBar from './TopBar'
const Playground = lazy(() => import('./pages/Playground'))
import Home2 from './pages/Home'
import Wallpaper from './Wallpaper'
import Logo from './Logo'
const Techniques = lazy(() => import('./pages/Techniques'))
const HashTable = lazy(() => import('./pages/HashTable'))
import './index.css'

const groups = [
  ['Overview', [['/dashboard', 'Dashboard', Home]]],
  ['Learn', [['/library', 'Algorithm library', BookOpen], ['/visualizer', 'Visualizer', Play], ['/structures', 'Data structures', Layers], ['/lists', 'Lists and queues', Link2], ['/hash', 'Hash table', Hash], ['/graphs', 'Graph explorer', Share2], ['/techniques', 'Greedy and DP', Table], ['/playground', 'Playground', FlaskConical]]],
  ['Develop', [['/editor', 'Code studio', Terminal], ['/lab', 'Efficiency lab', Gauge], ['/complexity', 'Complexity', Sigma]]],
  ['Practice', [['/practice', 'Practice arena', Code2], ['/quiz', 'Quiz', HelpCircle]]],
  ['My activity', [['/progress', 'Progress', TrendingUp]]],
  ['Account', [['/account', 'Account', User]]],
] as const
const nav = groups.flatMap(([, items]) => [...items])

function App() {
  const [open, setOpen] = useState(false), [small, setSmall] = useState(false)
  const { pathname } = useLocation()
  const title = nav.find(([to]) => pathname.startsWith(to))?.[1] ?? 'Page not found'
  if (pathname === '/') return <><Wallpaper /><Home2 /></>
  return (
    <><Wallpaper quiet />
    <div className="min-h-screen md:flex">
      <aside className={`nav-glass border-b md:border-r border-line p-4 shrink-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto ${small ? 'md:w-20' : 'md:w-60'}`}>
        <div className="flex justify-between items-center">
          <Logo compact={small} />
          <button className="md:hidden ghost" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu size={18} /></button>
        </div>
        <button className="hidden md:inline-block ghost mt-4" aria-label="Collapse or expand sidebar" aria-pressed={small} onClick={() => setSmall(!small)}><PanelLeft size={16} /></button>
        <nav aria-label="Main" className={`${open ? 'block' : 'hidden'} md:block mt-5 space-y-4`}>
          {groups.map(([group, items]) => <div key={group} className="space-y-1">
            <p className={`label px-3 ${small ? 'md:hidden' : ''}`}>{group}</p>
            {items.map(([to, label, Icon]) => (
              <NavLink key={to} title={label} aria-label={label} to={to} onClick={() => setOpen(false)}
                className={({ isActive }) => `flex gap-3 items-center rounded-xl px-3 py-2 text-sm transition-colors ${isActive ? 'bg-pink/15 text-soft shadow-[inset_2px_0_0_#E88EAF]' : 'text-dim hover:text-ink hover:bg-muted/60'}`}>
                <Icon size={17} className="shrink-0" /><span className={small ? 'md:hidden' : ''}>{label}</span>
              </NavLink>))}
          </div>)}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
      <TopBar title={title} />
      <main key={pathname} className="page p-5 md:p-10 pb-20 md:pb-20 w-full max-w-[1500px] mx-auto space-y-6">
        <Suspense fallback={<p className="text-dim">Loading…</p>}><Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/:id" element={<Detail />} />
          <Route path="/visualizer" element={<Visualizer />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/structures" element={<Structures />} />
          <Route path="/graphs" element={<Graphs />} />
          <Route path="/complexity" element={<Complexity />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/account" element={<Account />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/editor" element={<Compiler />} />
          <Route path="/lists" element={<Lists />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/hash" element={<HashTable />} />
          <Route path="/techniques" element={<Techniques />} />
          <Route path="*" element={<p>That page doesn’t exist. <Link className="text-pink" to="/">Go to the dashboard</Link></p>} />
        </Routes></Suspense>
      </main>
      </div>
    </div></>)
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
