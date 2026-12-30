// Each step writes one cell, so the page rebuilds the table by replaying steps.
export type Cell = { r: number; c: number; value: string | number; note: string }
export type Run = { rows: string[]; cols: string[]; steps: Cell[] }
const range = (n: number) => Array.from({ length: n }, (_, i) => String(i))

export function fibonacci(n: number): Run {
  const v: number[] = [], steps: Cell[] = []
  for (let i = 0; i <= n; i++) {
    v[i] = i < 2 ? i : v[i - 1] + v[i - 2]
    steps.push({ r: 0, c: i, value: v[i], note: i < 2 ? `Starting value F(${i}) = ${i}.` : `F(${i}) = ${v[i - 1]} + ${v[i - 2]}.` })
  }
  return { rows: ['F'], cols: range(n + 1), steps }
}
export function knapsack(weights: number[], values: number[], cap: number): Run {
  const t = [Array(cap + 1).fill(0)], steps: Cell[] = []
  weights.forEach((w, i) => {
    t.push([])
    for (let c = 0; c <= cap; c++) {
      const skip = t[i][c], take = w <= c ? t[i][c - w] + values[i] : -1
      t[i + 1][c] = Math.max(skip, take)
      steps.push({ r: i, c, value: t[i + 1][c], note: take > skip ? `Capacity ${c}: taking item ${i + 1} gives ${take}.` : `Capacity ${c}: leave item ${i + 1}, best stays ${skip}.` })
    }
  })
  return { rows: weights.map((w, i) => `item ${i + 1} (w${w}, v${values[i]})`), cols: range(cap + 1), steps }
}
export function lcs(a: string, b: string): Run {
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)), steps: Cell[] = []
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      t[i][j] = same ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1])
      steps.push({ r: i - 1, c: j - 1, value: t[i][j], note: same ? `${a[i - 1]} matches, so extend the diagonal.` : 'No match, so keep the longer neighbour.' })
    }
  return { rows: [...a], cols: [...b], steps }
}
// Greedy: always take the activity that finishes first and does not overlap.
export function activities(list: [number, number][]): Run {
  const sorted = [...list].sort((x, y) => x[1] - y[1])
  let free = -Infinity
  const steps = sorted.map(([s, f], c): Cell => {
    const ok = s >= free
    if (ok) free = f
    return { r: 0, c, value: ok ? 'take' : 'skip', note: ok ? `${s}-${f} fits, so take it.` : `${s}-${f} overlaps, so skip it.` }
  })
  return { rows: ['choice'], cols: sorted.map(([s, f]) => `${s}-${f}`), steps }
}
