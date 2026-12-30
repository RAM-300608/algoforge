import { useState } from 'react'
import Editor, { type Monaco } from '@monaco-editor/react'
import { Play, RotateCcw } from 'lucide-react'
import { Output, runCompiled, runJavaScript, runPython } from '../data/runners'

const languages = {
  python: { name: 'Python', note: 'Runs in your browser, or in the server sandbox if you are logged in and one is set up.',
    starter: 'name = input()\nprint(f"Hello, {name}!")\n' },
  javascript: { name: 'JavaScript', note: 'Runs in your browser. Call input() to read one line.',
    starter: 'const who = input()\nconsole.log(`Hello, ${who}!`)\n' },
  java: { name: 'Java', note: 'Code and input are sent to wandbox.org, so leave out anything private.',
    starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.println("Hello, " + in.nextLine() + "!");\n    }\n}\n' },
  c: { name: 'C', note: 'Code and input are sent to wandbox.org, so leave out anything private.',
    starter: '#include <stdio.h>\n\nint main(void) {\n    char name[50];\n    if (scanf("%49s", name) == 1) printf("Hello, %s!\\n", name);\n    return 0;\n}\n' },
}
type Lang = keyof typeof languages
const ids = Object.keys(languages) as Lang[]
const saved = (l: Lang) => { try { return localStorage.getItem(`algoforge-code-${l}`) ?? languages[l].starter } catch { return languages[l].starter } }

function theme(monaco: Monaco) {
  monaco.editor.defineTheme('midnight', { base: 'vs-dark', inherit: true,
    rules: [{ token: 'keyword', foreground: 'E88EAF' }, { token: 'string', foreground: 'F4B6C9' }, { token: 'comment', foreground: 'A99DA5' }],
    colors: { 'editor.background': '#191619', 'editor.lineHighlightBackground': '#292027', 'editorLineNumber.foreground': '#6d5f69', 'editorCursor.foreground': '#E88EAF', 'editor.selectionBackground': '#C66B9155' } })
}

export default function Compiler() {
  const [lang, setLang] = useState<Lang>('python')
  const [codes, setCodes] = useState(() => Object.fromEntries(ids.map(l => [l, saved(l)])) as Record<Lang, string>)
  const [input, setInput] = useState('Asha'), [result, setResult] = useState<(Output & { seconds: string }) | null>(null), [busy, setBusy] = useState(false)
  const change = (code: string, l: Lang) => { setCodes(c => ({ ...c, [l]: code })); try { localStorage.setItem(`algoforge-code-${l}`, code) } catch { /* storage blocked */ } }
  const run = async () => {
    if (busy) return
    setBusy(true); setResult(null)
    const start = performance.now(), code = codes[lang]
    const output = await (lang === 'python' ? runPython(code, input) : lang === 'javascript' ? runJavaScript(code, input) : runCompiled(lang === 'c' ? 'C' : 'Java', code, input))
    setResult({ ...output, seconds: ((performance.now() - start) / 1000).toFixed(2) }); setBusy(false)
  }
  return (<>
    <header><p className="label">Write, run, learn</p><h1>Code studio</h1></header>
    <div className="flex flex-wrap items-center gap-3">
      <div className="glass rounded-2xl p-1 flex flex-wrap gap-1" role="group" aria-label="Language">{ids.map(l =>
        <button key={l} disabled={busy} aria-pressed={lang === l} onClick={() => { setLang(l); setResult(null) }} className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${lang === l ? 'bg-pink text-bg' : 'text-dim hover:text-ink'}`}>{languages[l].name}</button>)}</div>
      <div className="flex gap-3 sm:ml-auto">
        <button className="ghost flex items-center gap-2" disabled={busy} onClick={() => { change(languages[lang].starter, lang); setResult(null) }}><RotateCcw size={16} />Reset</button>
        <button className="btn flex items-center gap-2" disabled={busy} onClick={run}><Play size={16} />{busy ? 'Running…' : 'Run'}</button>
      </div>
    </div>
    <p className="text-dim text-sm">{languages[lang].note} Press Ctrl or ⌘ with Enter to run.</p>
    <div className="grid xl:grid-cols-[2fr_1fr] gap-4">
      <div className="card !p-0 overflow-hidden min-w-0" onKeyDownCapture={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); run() } }}>
        <Editor height="520px" path={lang} language={lang} theme="midnight" beforeMount={theme} value={codes[lang]} onChange={v => change(v ?? '', lang)}
          options={{ minimap: { enabled: false }, fontSize: 14, fontFamily: 'JetBrains Mono, monospace', scrollBeyondLastLine: false, automaticLayout: true, padding: { top: 16 } }} />
      </div>
      <div className="flex flex-col gap-4 min-w-0">
        <label className="card block"><span className="label">Input</span><textarea className="field block w-full font-mono mt-3" rows={4} placeholder="One value per line" value={input} onChange={e => setInput(e.target.value)} /></label>
        <section className="card flex-1 min-h-60" aria-live="polite">
          <div className="flex justify-between gap-2"><span className="label">Output</span>{result && <span className="font-mono text-xs text-dim">{result.seconds}s</span>}</div>
          <h2 className="mt-3">{busy ? 'Running…' : result?.status ?? 'Ready when you are'}</h2>
          <pre className="font-mono text-sm whitespace-pre-wrap break-words max-h-80 overflow-auto">{result ? result.text || 'Your program printed nothing.' : 'Press Run to see what your program prints.'}</pre>
        </section>
      </div>
    </div>
  </>)
}
