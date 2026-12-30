import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, User } from 'lucide-react'
import { getActivity } from './data/store'

export default function TopBar({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const recent = open ? getActivity().slice(0, 5) : []
  return (<header className="relative z-20 nav-glass flex justify-between items-center border-b border-line px-5 md:px-10 py-3">
    <p className="text-dim text-sm"><Link to="/">AlgoForge</Link> / <span className="text-ink">{title}</span></p>
    <div className="flex gap-3 items-center">
      <button className="ghost" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen(!open)}><Bell size={16} /></button>
      <Link className="ghost" to="/account" aria-label="Your account"><User size={16} /></Link>
    </div>
    {open && <div className="card absolute right-5 top-14 z-10 w-72 text-sm space-y-2">
      <h2>Latest activity</h2>
      {recent.length ? recent.map((a, i) => <p key={i}>{a.text}<span className="block text-dim">{new Date(a.at).toLocaleString()}</span></p>) : <p className="text-dim">Nothing new yet.</p>}
    </div>}
  </header>)
}
