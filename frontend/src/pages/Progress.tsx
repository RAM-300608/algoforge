import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useEffect, useState } from 'react'
import { api, getToken } from '../data/api'
import { getActivity } from '../data/store'
import { getSubmissions } from '../data/submissions'

export default function Progress() {
  const acts = getActivity(), subs = getSubmissions()
  const solved = new Set(subs.filter(s => s.verdict === 'Accepted').map(s => s.id)).size
  const accuracy = subs.length ? `${Math.round(subs.filter(s => s.verdict === 'Accepted').length / subs.length * 100)}%` : 'No submissions yet'
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    const same = (x: { at: number }) => new Date(x.at).toDateString() === d.toDateString()
    return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), actions: acts.filter(same).length + subs.filter(same).length }
  })
  const [saved, setSaved] = useState<{ solved: number; submissions: number; accepted: number; quizzes: { topic: string; score: number; total: number }[] } | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { if (getToken()) api('/progress').then(setSaved).catch(e => setError(e.message)) }, [])
  return (<>
    <h1>Your progress</h1>
    <div className="grid sm:grid-cols-2 gap-4">{[['Problems solved', solved], ['Submissions accepted', accuracy]].map(([l, v]) => <div className="card" key={l}><p className="text-dim">{l}</p><p className="text-2xl text-pink font-extrabold">{v}</p></div>)}</div>
    {error && <p role="alert">{error}</p>}
    {saved ? <section className="card"><h2>Saved to your account</h2><p>{saved.solved} problems solved, {saved.accepted} of {saved.submissions} submissions accepted.</p>
      <ul>{saved.quizzes.map((q, i) => <li key={i}>{q.topic}: {q.score} of {q.total}</li>)}</ul></section> : <p className="text-dim">Log in to keep scores on your account. The figures here are from this browser.</p>}
    <section className="card"><h2>Last seven days</h2><ResponsiveContainer width="100%" height={240}><BarChart data={days}><XAxis dataKey="day" stroke="#A99DA5" /><YAxis allowDecimals={false} stroke="#A99DA5" /><Tooltip cursor={false} contentStyle={{ background: '#292027' }} /><Bar dataKey="actions" fill="#E88EAF" /></BarChart></ResponsiveContainer></section>
  </>)
}
