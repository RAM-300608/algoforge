import { api, getToken } from './api'

export type Output = { status: string; text: string }

// Python runs in your browser with Pyodide, inside a Web Worker. It never touches our server.
const source = `importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js')
const ready = loadPyodide()
onmessage = async ({ data: { code, input } }) => {
  let out = ''
  const add = s => { if (out.length < 20000) out += s + '\\n' }
  try {
    const py = await ready
    postMessage({ started: true })
    const lines = input ? input.split('\\n') : []
    py.setStdin({ stdin: () => lines.shift() })
    py.setStdout({ batched: add }); py.setStderr({ batched: add })
    const globals = py.toPy({ __name__: '__main__' })
    try { await py.runPythonAsync(code, { globals }) } finally { globals.destroy() }
    postMessage({ status: 'Finished', text: out })
  } catch (e) { postMessage({ status: 'Error', text: out + e.message }) }
}`

let worker: Worker | null = null
// Uses the isolated server sandbox when logged in and configured, otherwise the browser.
export async function runPython(code: string, input: string): Promise<Output> {
  if (getToken()) {
    try {
      const r = await api('/run', { language: 'python', code, stdin: input })
      return { status: `${r.verdict} (server sandbox)`, text: [r.output, r.error].filter(Boolean).join('\n') }
    } catch { /* sandbox unavailable: fall through */ }
  }
  const local = await runInBrowser(code, input)
  return { ...local, status: `${local.status} (in your browser)` }
}
function runInBrowser(code: string, input: string): Promise<Output> {
  return new Promise(resolve => {
    worker ??= new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })))
    let timer = setTimeout(() => stop('Could not load Python', 'Check your internet connection and try again.'), 60000)
    function stop(status: string, text: string) { clearTimeout(timer); worker?.terminate(); worker = null; resolve({ status, text }) }
    worker.onerror = e => stop('Could not load Python', e.message)
    worker.onmessage = ({ data }) => {
      clearTimeout(timer)
      if (data.started) timer = setTimeout(() => stop('Time limit exceeded', 'Stopped after 5 seconds.'), 5000)
      else resolve(data)
    }
    worker.postMessage({ code, input })
  })
}

// C and Java are compiled and run by Wandbox, a free public sandbox. The code is sent to their servers.
const wandbox = 'https://wandbox.org/api'
export async function runCompiled(language: 'C' | 'Java', code: string, input: string): Promise<Output> {
  // Wandbox saves Java as prog.java, so a top-level "public class" would not compile
  const source = language === 'Java' ? code.replace(/^public\s+(?=(?:(?:final|abstract)\s+)?(?:class|interface|enum|record)\b)/gm, '') : code
  try {
    const signal = AbortSignal.timeout(30000)
    const list: { name: string; language: string }[] = await (await fetch(`${wandbox}/list.json`, { signal })).json()
    const compiler = list.find(c => c.language === language)?.name
    if (!compiler) return { status: 'Unavailable', text: `The service has no ${language} compiler right now.` }
    const res = await fetch(`${wandbox}/compile.json`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ compiler, code: source, stdin: input }), signal })
    if (!res.ok) return { status: 'Unavailable', text: `The compile service answered with error ${res.status}. Try again shortly.` }
    const r = await res.json()
    const text = [r.compiler_error, r.program_output, r.program_error, r.signal].filter(Boolean).join('\n')
    return { status: r.status === '0' ? 'Finished' : 'Error', text }
  } catch {
    return { status: 'Unavailable', text: 'Could not reach the compile service. Check your internet connection.' }
  }
}

// JavaScript runs in a Web Worker in your browser, stopped after 5 seconds.
const jsSource = `onmessage = async ({ data: { code, input } }) => {
  let out = ''
  const show = x => typeof x === 'string' ? x : x === undefined ? 'undefined' : JSON.stringify(x)
  const print = (...a) => { if (out.length < 20000) out += a.map(show).join(' ') + '\\n' }
  console.log = console.info = console.warn = console.error = print
  const lines = input ? input.split('\\n') : []
  try {
    const Run = Object.getPrototypeOf(async () => {}).constructor
    await new Run('input', code)(() => lines.shift() ?? '')
    postMessage({ status: 'Finished', text: out })
  } catch (e) { postMessage({ status: 'Error', text: out + String(e) }) }
}`
export function runJavaScript(code: string, input: string): Promise<Output> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([jsSource], { type: 'text/javascript' }))
    const w = new Worker(url)
    const end = (r: Output) => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(r) }
    const timer = setTimeout(() => end({ status: 'Time limit exceeded', text: 'Stopped after 5 seconds.' }), 5000)
    w.onmessage = e => end(e.data)
    w.onerror = e => end({ status: 'Error', text: e.message })
    w.postMessage({ code, input })
  })
}
