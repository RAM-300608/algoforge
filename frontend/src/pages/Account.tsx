import { useEffect, useState } from 'react'
import { api, getToken, setToken } from '../data/api'
import Settings from './Settings'

export default function Account() {
  const [signed, setSigned] = useState(!!getToken()), [isNew, setNew] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<{ id: number; text: string; at: string }[] | null>(null)
  useEffect(() => { if (signed) api('/activity').then(setHistory).catch(e => { setError(e.message); setSigned(!!getToken()) }) }, [signed])
  const submit = async () => {
    setBusy(true); setError('')
    try { const r = await api(isNew ? '/auth/register' : '/auth/login', form); setToken(r.token); setSigned(true) }
    catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  const field = (key: keyof typeof form, label: string, type: string) => <label className="block">{label}<input className="field block w-full" type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} onKeyDown={e => e.key === 'Enter' && submit()} /></label>
  return (<>
    <h1>Your account</h1>
    {error && <p role="alert" className="text-red-400">{error}</p>}
    {signed ? <>
      <button className="ghost" onClick={() => { setToken(null); setSigned(false); setHistory(null); setError('') }}>Log out</button>
      <Settings />
      <section className="card"><h2>Saved history</h2>{history === null ? <p>Loading…</p> : !history.length ? <p className="text-dim">Nothing saved yet. Visualize an algorithm while logged in.</p> :
        <ul className="space-y-1">{history.map(h => <li key={h.id}>{h.text} <span className="text-dim text-sm">{new Date(h.at).toLocaleString()}</span></li>)}</ul>}</section>
    </> : <div className="card max-w-sm space-y-3">
      {isNew && field('name', 'Name', 'text')}{field('email', 'Email', 'email')}{field('password', 'Password (8 or more characters)', 'password')}
      <button className="btn" disabled={busy} onClick={submit}>{busy ? 'One moment…' : isNew ? 'Create account' : 'Log in'}</button>
      <button className="block text-soft underline cursor-pointer" onClick={() => { setNew(!isNew); setError('') }}>{isNew ? 'I already have an account' : 'I’m new here'}</button>
    </div>}
  </>)
}
