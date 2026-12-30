import { useEffect, useState } from 'react'
import { api, setToken } from '../data/api'
import ContentAdmin from './ContentAdmin'

type Person = { id: number; name: string; email: string; role: 'student'|'admin' }

export default function Settings() {
  const [me, setMe] = useState<Person | null>(null), [name, setName] = useState('')
  const [current, setCurrent] = useState(''), [next, setNext] = useState(''), [note, setNote] = useState('')
  const [admin, setAdmin] = useState<{ actions: number; users: Person[] } | null>(null)
  const [subs, setSubs] = useState<{ id: number; email: string; problem: string; verdict: string; judged_by: string; at: string }[]>([])
  const attempt = (work: () => Promise<void>) => { setNote(''); work().catch(e => setNote(e.message)) }
  const loadAdmin = async () => { setAdmin(await api('/admin/overview')); setSubs(await api('/admin/submissions')) }
  useEffect(() => { attempt(async () => { const p: Person = await api('/me'); setMe(p); setName(p.name); if (p.role === 'admin') await loadAdmin() }) }, [])
  const saveName = () => attempt(async () => { setMe(await api('/me', { name })); setNote('Name saved.') })
  const savePassword = () => attempt(async () => { const r = await api('/me/password', { current, new: next }); setToken(r.token); setCurrent(''); setNext(''); setNote('Password changed.') })
  const toggle = (u: Person) => attempt(async () => { await api(`/admin/users/${u.id}/role`, { role: u.role === 'admin' ? 'student' : 'admin' }); await loadAdmin() })
  if (!me) return <p>{note || 'Loading your profile…'}</p>
  return (<>
    {note && <p role="status" className="text-soft">{note}</p>}
    <section className="card max-w-sm space-y-3"><h2>Profile</h2><p className="text-dim">{me.email}</p>
      <label className="block">Name<input className="field block w-full" value={name} onChange={e => setName(e.target.value)} /></label>
      <button className="btn" onClick={saveName}>Save name</button></section>
    <section className="card max-w-sm space-y-3"><h2>Password</h2>
      <label className="block">Current password<input type="password" className="field block w-full" value={current} onChange={e => setCurrent(e.target.value)} /></label>
      <label className="block">New password<input type="password" className="field block w-full" value={next} onChange={e => setNext(e.target.value)} /></label>
      <button className="btn" onClick={savePassword}>Change password</button></section>
    {admin && <section className="card overflow-x-auto"><h2>Administration</h2><p className="text-dim">{admin.users.length} users, {admin.actions} saved actions</p>
      <ul>{admin.users.map(u => <li key={u.id} className="flex flex-wrap justify-between gap-2 border-t border-line py-2"><span>{u.name}, {u.email} ({u.role})</span>
        {u.id !== me.id && <button className="ghost" onClick={() => toggle(u)}>{u.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>}</li>)}</ul></section>}
    {me.role === 'admin' && <section className="card overflow-x-auto"><h2>Recent submissions</h2>{!subs.length ? <p className="text-dim">No submissions yet.</p> :
      <table className="w-full text-sm text-left"><thead><tr><th>User</th><th>Problem</th><th>Verdict</th><th>Checked by</th><th>When</th></tr></thead>
        <tbody>{subs.map(s => <tr key={s.id} className="border-t border-line"><td>{s.email}</td><td>{s.problem}</td><td>{s.verdict}</td><td>{s.judged_by}</td><td>{new Date(s.at).toLocaleString()}</td></tr>)}</tbody></table>}</section>}
    {me.role === 'admin' && <ContentAdmin />}
  </>)
}
