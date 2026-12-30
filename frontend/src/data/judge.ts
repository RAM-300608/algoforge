import type { Test } from './problems'
export type Result = { verdict: string; passed: number; total: number; output: string; ms: number }

// Runs your code in a Web Worker, so an endless loop can be stopped without freezing the page.
const source = `onmessage = ({ data: { code, tests } }) => {
  const logs = []; console.log = (...a) => { if (logs.length < 100) logs.push(a.map(x => JSON.stringify(x)).join(' ')) }
  let passed = 0, verdict = 'Accepted'; const t = performance.now()
  try {
    const solve = new Function(code + '\\nreturn solve')()
    for (const { args, expected } of tests) {
      const got = solve(...args)
      if (expected === undefined) logs.push('Returned: ' + JSON.stringify(got))
      else if (JSON.stringify(got) === JSON.stringify(expected)) passed++
      else { verdict = 'Wrong answer'; logs.push('Input ' + JSON.stringify(args) + ' should give ' + JSON.stringify(expected) + ', got ' + JSON.stringify(got)); break }
    }
  } catch (e) { verdict = 'Runtime error'; logs.push(String(e)) }
  postMessage({ verdict, passed, total: tests.length, output: logs.join('\\n'), ms: Math.round(performance.now() - t) })
}`

export function judge(code: string, tests: (Test | { args: unknown[] })[]): Promise<Result> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
    const worker = new Worker(url)
    const end = (r: Result) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve(r) }
    const fail = (verdict: string, output: string) => end({ verdict, output, passed: 0, total: tests.length, ms: 0 })
    const timer = setTimeout(() => fail('Time limit exceeded', 'Stopped after 2 seconds. Look for a loop that never ends.'), 2000)
    worker.onmessage = e => end(e.data)
    worker.onerror = e => fail('Runtime error', e.message)
    worker.postMessage({ code, tests })
  })
}
