import { algorithms, needsSorted, randomArray } from './src/data/algorithms.ts'
import assert from 'node:assert'
for (const algo of algorithms) for (let k = 0; k < 200; k++) {
  const a = randomArray(k % 25, k % 2 ? 'Random' : 'Many duplicates')
  const sorted = [...a].sort((x, y) => x - y)
  if (algo.kind === 'Sorting') { const b = [...a]; [...algo.run(b, 0)]; assert.deepStrictEqual(b, sorted, algo.id) }
  else { const d = needsSorted(algo.id) ? sorted : a; const t = k % 3 ? d[0] ?? 1 : 1000
    assert.strictEqual([...algo.run(d, t)].some(s => s.type === 'found'), d.includes(t), algo.id) }
}
console.log('All algorithm tests passed')

import { problems } from './src/data/problems.ts'
const solutions: Record<string, (...a: any[]) => unknown> = {
  middle: (v: number[]) => v[v.length >> 1] ?? null,
  depth: (t: (number | null)[]) => { const d = (i: number): number => t[i] == null ? 0 : 1 + Math.max(d(2 * i + 1), d(2 * i + 2)); return d(0) },
  greater: (n: number[]) => n.map((x, i) => n.slice(i + 1).find(y => y > x) ?? -1),
  window: (n: number[], k: number) => n.slice(k - 1).map((_, i) => Math.max(...n.slice(i, i + k))),
  route: (n: number, e: number[][]) => { const d = Array(n).fill(Infinity); d[0] = 0; for (let r = 0; r < n; r++) for (const [a, b, w] of e) d[b] = Math.min(d[b], d[a] + w); return d[n - 1] === Infinity ? -1 : d[n - 1] },
  sum: (n: number[]) => n.reduce((a, b) => a + b, 0),
  find: (n: number[], t: number) => n.indexOf(t),
  brackets: (s: string) => { let p = ''; while (p !== s) { p = s; s = s.replace(/\(\)|\[\]|\{\}/, '') } return !s },
  pair: (n: number[], t: number) => n.some((x, i) => n.some((y, j) => i !== j && x + y === t)),
  islands: (g: number[][]) => { const sink = (r: number, c: number) => { if (g[r]?.[c] !== 1) return; g[r][c] = 0; sink(r+1,c); sink(r-1,c); sink(r,c+1); sink(r,c-1) }
    let k = 0; g.forEach((row, r) => row.forEach((_, c) => { if (g[r][c]) { k++; sink(r, c) } })); return k },
}
for (const q of problems) for (const t of q.tests) assert.deepStrictEqual(solutions[q.id](...structuredClone(t.args)), t.expected, q.id)
console.log('All problem tests passed')

import { kruskal, prim, topological } from './src/data/graphs.ts'
const g = [{ a: 'A', b: 'B', w: 4 }, { a: 'A', b: 'C', w: 1 }, { a: 'C', b: 'B', w: 2 }, { a: 'B', b: 'D', w: 5 }]
const cost = (e: typeof g) => e.reduce((s, x) => s + x.w, 0)
assert.strictEqual(cost(kruskal(g)), 8); assert.strictEqual(cost(prim(g, 'A')), 8)
assert.deepStrictEqual(topological(g), ['A', 'C', 'B', 'D'])
assert.strictEqual(topological([...g, { a: 'D', b: 'A', w: 1 }]), null)
console.log('All graph tests passed')

import { bellmanFord, floydWarshall } from './src/data/graphs.ts'
import { avlInsert, height, traverse, type Node } from './src/data/trees.ts'
const neg = [{ a: 'A', b: 'B', w: 4 }, { a: 'A', b: 'C', w: 5 }, { a: 'C', b: 'B', w: -3 }]
assert.strictEqual(bellmanFord(neg, 'A')!.B, 2)
assert.strictEqual(floydWarshall(neg, ['A', 'B', 'C'])![0][1], 2)
const loop = [...neg, { a: 'B', b: 'C', w: 1 }]
assert.strictEqual(bellmanFord(loop, 'A'), null); assert.strictEqual(floydWarshall(loop, ['A', 'B', 'C']), null)
const avl = Array.from({ length: 15 }, (_, i) => i).reduce<Node | undefined>(avlInsert, undefined)
assert.strictEqual(height(avl), 4); assert.deepStrictEqual(traverse(avl, 'in'), Array.from({ length: 15 }, (_, i) => i))
console.log('All path and tree tests passed')

import { activities, fibonacci, knapsack, lcs } from './src/data/techniques.ts'
const last = (r: { steps: { value: unknown }[] }) => r.steps[r.steps.length - 1].value
assert.strictEqual(last(fibonacci(10)), 55)
assert.strictEqual(last(knapsack([2, 3, 4], [3, 4, 6], 6)), 9)
assert.strictEqual(last(lcs('FLOWER', 'FORGE')), 3)
assert.strictEqual(activities([[1, 4], [3, 5], [0, 6], [5, 7], [8, 9], [5, 9]]).steps.filter(s => s.value === 'take').length, 3)
console.log('All technique tests passed')
