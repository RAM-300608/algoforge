import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { Problem, problems } from '../data/problems'
import { api, getToken } from '../data/api'
import { judge, Result } from '../data/judge'
import { getSubmissions, saveSubmission } from '../data/submissions'

const free = 'function solve(nums) {\n  console.log("Hello", nums)\n  return nums.length\n}\n'

export default function Practice() {
  const [id, setId] = useState('free'), [code, setCode] = useState(free), [input, setInput] = useState('[[3, 1, 2]]')
  const [query, setQuery] = useState(''), [level, setLevel] = useState('All levels'), [topic, setTopic] = useState('All topics')
  const [lang, setLang] = useState('javascript')
  const [result, setResult] = useState<Result | null>(null), [busy, setBusy] = useState(false)
  const [all, setAll] = useState<Problem[]>(problems)
  useEffect(() => { // problems added by an admin; the built-in ones work without the server
    api('/content/problems').then((rows: (Problem & { id: number; params: string })[]) =>
      setAll([...problems, ...rows.map(r => ({ ...r, id: `db-${r.id}`, starter: `function solve(${r.params}) {\n  // your code here\n}\n` }))])).catch(() => {})
  }, [])
  const problem = all.find(p => p.id === id)
  const starterFor = (l: string, js: string) => l === 'python' ? js.replace(/^function solve\((.*)\) \{[\s\S]*$/, 'def solve($1):\n    pass\n') : js
  const matches = all.filter(p => p.title.toLowerCase().includes(query.toLowerCase()) && (level === 'All levels' || p.level === level) && (topic === 'All topics' || (p.topic ?? 'Added') === topic))
  const listed = problem && !matches.includes(problem) ? [problem, ...matches] : matches // keep the open problem selectable
  const choose = (next: string) => { setId(next); setLang('javascript'); setCode(all.find(p => p.id === next)?.starter ?? free); setResult(null) }
  const run = async (submit: boolean) => {
    if (submit && id.startsWith('db-')) { // judged on the server, including hidden tests
      if (!getToken()) return setResult({ verdict: 'Log in first', output: 'Added problems are judged on the server.', passed: 0, total: 0, ms: 0 })
      setBusy(true)
      try {
        const judged = await api('/judge', { problem: Number(id.slice(3)), language: lang, code })
        setResult({ ms: 0, ...judged }); saveSubmission({ id, verdict: judged.verdict, at: Date.now() })
      }
      catch (e) { setResult({ verdict: 'Not judged', output: (e as Error).message, passed: 0, total: 0, ms: 0 }) }
      return setBusy(false)
    }
    let tests
    if (submit && problem) tests = problem.tests
    else if (problem) tests = problem.tests.slice(0, 1)
    else {
      try { const args = JSON.parse(input); if (!Array.isArray(args)) throw 0; tests = [{ args }] }
      catch { return setResult({ verdict: 'Check your input', output: 'Write the arguments as a JSON list, like [[3, 1, 2]].', passed: 0, total: 0, ms: 0 }) }
    }
    setBusy(true)
    const r = await judge(code, tests)
    setResult(!problem && r.verdict === 'Accepted' ? { ...r, verdict: 'Finished', total: 0 } : r); setBusy(false)
    if (submit && problem) saveSubmission({ id, verdict: r.verdict, at: Date.now() })
  }
  return (<>
    <h1>Code and practice</h1>
    <p className="text-dim">Built-in problems use JavaScript in your browser. Added problems also accept Python and are judged in a server sandbox. Write a function called solve.</p>
    <div className="flex flex-wrap gap-3 items-center">
      <input className="field" aria-label="Search by title" placeholder="Search by title" value={query} onChange={e => setQuery(e.target.value)} />
      <select className="field" aria-label="Level" value={level} onChange={e => setLevel(e.target.value)}>{['All levels', 'Easy', 'Medium', 'Hard'].map(x => <option key={x}>{x}</option>)}</select>
      <select className="field" aria-label="Topic" value={topic} onChange={e => setTopic(e.target.value)}>{['All topics', ...new Set(all.map(p => p.topic ?? 'Added'))].map(x => <option key={x}>{x}</option>)}</select>
      <span className="text-dim text-sm">{matches.length} of {all.length} problems</span>
    </div>
    <select className="field" aria-label="Problem" value={id} disabled={busy} onChange={e => choose(e.target.value)}><option value="free">Free play</option>{listed.map(p => <option key={p.id} value={p.id}>{p.title} ({p.level})</option>)}</select>
    {problem ? <div className="card space-y-2"><p>{problem.text}</p><p className="font-mono text-sm text-soft">Example: {JSON.stringify(problem.tests[0].args)} gives {JSON.stringify(problem.tests[0].expected)}</p></div>
      : <label className="block">Input (a list of arguments)<input className="field block w-full font-mono" value={input} onChange={e => setInput(e.target.value)} /></label>}
    {id.startsWith('db-') && <select className="field" aria-label="Language" value={lang} disabled={busy} onChange={e => { setLang(e.target.value); setCode(starterFor(e.target.value, problem!.starter)); setResult(null) }}><option value="javascript">JavaScript</option><option value="python">Python</option></select>}
    <div className="border border-line rounded-2xl overflow-hidden"><Editor height="320px" language={lang} theme="vs-dark" value={code} onChange={v => setCode(v ?? '')} options={{ minimap: { enabled: false }, fontSize: 14 }} /></div>
    <div className="flex flex-wrap gap-3">
      <button className="ghost" disabled={busy} onClick={() => run(false)} hidden={lang === 'python'}>{problem ? 'Run example' : 'Run'}</button>
      {problem && <button className="btn" disabled={busy} onClick={() => run(true)}>Submit</button>}
      <button className="ghost" disabled={busy} onClick={() => choose(id)}>Reset</button>
    </div>
    {result && <div className="card" aria-live="polite"><h2>{result.verdict}</h2>{result.total > 0 && <p>{result.passed} of {result.total} tests passed, {result.ms} ms</p>}<pre className="font-mono text-sm whitespace-pre-wrap">{result.output}</pre></div>}
    {problem && <ul className="text-dim text-sm">{getSubmissions().filter(s => s.id === id).slice(0, 5).map(s => <li key={s.at}>{s.verdict}, {new Date(s.at).toLocaleString()}</li>)}</ul>}
  </>)
}
