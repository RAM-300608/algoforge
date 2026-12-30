// Each algorithm is a generator that yields small events. The UI replays them,
// so we never store a full copy of the array for every step.
export type Step = { type: 'compare'|'swap'|'set'|'found'|'done'; i: number; j?: number; value?: number; note: string }
type Gen = (a: number[], target: number) => Generator<Step>

const compare = (a: number[], i: number, j: number): Step => ({ type: 'compare', i, j, note: `Is ${a[i]} bigger than ${a[j]}?` })
function swap(a: number[], i: number, j: number): Step {
  const note = `Swap ${a[i]} and ${a[j]}.`
  ;[a[i], a[j]] = [a[j], a[i]]
  return { type: 'swap', i, j, note }
}

function* bubble(a: number[]) {
  for (let end = a.length - 1; end > 0; end--) {
    let moved = false
    for (let i = 0; i < end; i++) {
      yield compare(a, i, i + 1)
      if (a[i] > a[i + 1]) { yield swap(a, i, i + 1); moved = true }
    }
    if (!moved) return
  }
}
function* selection(a: number[]) {
  for (let i = 0; i < a.length - 1; i++) {
    let min = i
    for (let j = i + 1; j < a.length; j++) { yield compare(a, min, j); if (a[j] < a[min]) min = j }
    if (min !== i) yield swap(a, i, min)
  }
}
function* insertion(a: number[]) {
  for (let i = 1; i < a.length; i++)
    for (let j = i; j > 0; j--) {
      yield compare(a, j - 1, j)
      if (a[j - 1] <= a[j]) break
      yield swap(a, j - 1, j)
    }
}
function* merge(a: number[], lo = 0, hi = a.length - 1): Generator<Step> {
  if (lo >= hi) return
  const mid = (lo + hi) >> 1
  yield* merge(a, lo, mid); yield* merge(a, mid + 1, hi)
  const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1)
  let l = 0, r = 0
  for (let k = lo; k <= hi; k++) {
    if (l < L.length && r < R.length) yield { type: 'compare', i: k, note: `Compare ${L[l]} with ${R[r]} from the two halves.` }
    const value = r >= R.length || (l < L.length && L[l] <= R[r]) ? L[l++] : R[r++]
    a[k] = value
    yield { type: 'set', i: k, value, note: `Place ${value} at position ${k}.` }
  }
}
function* quick(a: number[]) {
  const todo = [[0, a.length - 1]] // our own stack, so big inputs can't overflow
  while (todo.length) {
    const [lo, hi] = todo.pop()!
    if (lo >= hi) continue
    yield swap(a, (lo + hi) >> 1, hi) // middle value becomes the pivot
    let p = lo
    for (let i = lo; i < hi; i++) { yield compare(a, i, hi); if (a[i] < a[hi]) { yield swap(a, i, p); p++ } }
    yield swap(a, p, hi)
    todo.push([lo, p - 1], [p + 1, hi])
  }
}
function* sink(a: number[], i: number, size: number): Generator<Step> {
  while (2 * i + 1 < size) {
    let c = 2 * i + 1
    if (c + 1 < size) { yield compare(a, c + 1, c); if (a[c + 1] > a[c]) c++ }
    yield compare(a, c, i)
    if (a[c] <= a[i]) return
    yield swap(a, i, c); i = c
  }
}
function* heap(a: number[]) {
  for (let i = (a.length >> 1) - 1; i >= 0; i--) yield* sink(a, i, a.length)
  for (let end = a.length - 1; end > 0; end--) { yield swap(a, 0, end); yield* sink(a, 0, end) }
}
function* linear(a: number[], t: number): Generator<Step> {
  for (let i = 0; i < a.length; i++) {
    yield { type: 'compare', i, note: `Is ${a[i]} the ${t} we want?` }
    if (a[i] === t) { yield { type: 'found', i, note: `Found ${t} at position ${i}.` }; return }
  }
}
function* binary(a: number[], t: number): Generator<Step> {
  let lo = 0, hi = a.length - 1
  while (lo <= hi) {
    const m = (lo + hi) >> 1
    yield { type: 'compare', i: m, note: `Middle of positions ${lo}–${hi} is ${a[m]}. Looking for ${t}.` }
    if (a[m] === t) { yield { type: 'found', i: m, note: `Found ${t} at position ${m}.` }; return }
    if (a[m] < t) lo = m + 1; else hi = m - 1
  }
}

function* jump(a: number[], t: number): Generator<Step> {
  const size = Math.max(1, Math.floor(Math.sqrt(a.length)))
  let start = 0
  while (start < a.length) {
    const end = Math.min(start + size, a.length) - 1
    yield { type: 'compare', i: end, note: `Does this block end at ${t} or higher? It ends at ${a[end]}.` }
    if (a[end] >= t) break
    start += size
  }
  for (let i = start; i < Math.min(start + size, a.length); i++) {
    yield { type: 'compare', i, note: `Checking ${a[i]} inside the block.` }
    if (a[i] === t) { yield { type: 'found', i, note: `Found ${t} at position ${i}.` }; return }
  }
}
function* interpolation(a: number[], t: number): Generator<Step> {
  let lo = 0, hi = a.length - 1
  while (lo <= hi && t >= a[lo] && t <= a[hi]) {
    const m = a[hi] === a[lo] ? lo : lo + Math.floor(((t - a[lo]) * (hi - lo)) / (a[hi] - a[lo]))
    yield { type: 'compare', i: m, note: `Estimate position ${m}, which holds ${a[m]}.` }
    if (a[m] === t) { yield { type: 'found', i: m, note: `Found ${t} at position ${m}.` }; return }
    if (a[m] < t) lo = m + 1; else hi = m - 1
  }
}
export const needsSorted = (id: string) => ['binary', 'jump', 'interpolation'].includes(id)

export type Algorithm = { id: string; name: string; kind: 'Sorting'|'Searching'; run: Gen; about: string; code: string; best: string; average: string; worst: string; space: string; use: string }
const make = (id: string, name: string, kind: Algorithm['kind'], run: Gen, best: string, average: string, worst: string, space: string, about: string, use: string, code: string): Algorithm =>
  ({ id, name, kind, run, best, average, worst, space, about, use, code })

export const algorithms: Algorithm[] = [
  make('bubble','Bubble sort','Sorting',bubble,'n','n²','n²','1','Walk through the list, swapping neighbours that are out of order. The largest value settles at the end on each pass.','Teaching, or checking a nearly sorted list.','repeat for each pass:\n  for each neighbouring pair:\n    if left > right: swap\n  stop if nothing moved'),
  make('selection','Selection sort','Sorting',selection,'n²','n²','n²','1','Find the smallest remaining value and move it to the front.','When writing to memory is expensive.','for i from start to end:\n  min = smallest item from i\n  swap a[i], a[min]'),
  make('insertion','Insertion sort','Sorting',insertion,'n','n²','n²','1','Take one item at a time and slide it into place, like sorting cards in your hand.','Small or nearly sorted data.','for each item:\n  while left neighbour is bigger:\n    swap them'),
  make('merge','Merge sort','Sorting',merge,'n log n','n log n','n log n','n','Split the list in half, sort each half, then merge them.','Large data and stable sorting.','sort(left half)\nsort(right half)\nmerge the two halves'),
  make('quick','Quick sort','Sorting',quick,'n log n','n log n','n²','n','Pick a pivot, put smaller values before it, and repeat on each side. This version keeps its own stack.','General purpose in-memory sorting.','pivot = middle item\nmove smaller items before pivot\nrepeat on both sides'),
  make('heap','Heap sort','Sorting',heap,'n log n','n log n','n log n','1','Build a max heap, then repeatedly move the largest item to the end. Best case assumes distinct values.','Guaranteed speed with little extra memory.','build max heap\nwhile heap has items:\n  swap root with last\n  sink new root'),
  make('linear','Linear search','Searching',linear,'1','n','n','1','Check every item until you find the target.','Unsorted or short lists.','for each item:\n  if item == target: return it'),
  make('binary','Binary search','Searching',binary,'1','log n','log n','1','On sorted data, check the middle and discard half each time.','Lookups in sorted data.','while range not empty:\n  check middle\n  keep the half that can hold target'),
  make('jump','Jump search','Searching',jump,'1','√n','√n','1','Jump ahead in blocks, then check one block item by item. Needs sorted data.','Sorted data where stepping backwards is costly.','jump by √n until block end >= target\nscan that block'),
  make('interpolation','Interpolation search','Searching',interpolation,'1','log log n','n','1','Guess the position from the value, like opening a dictionary near the right letter. The average assumes evenly spread sorted data.','Large, evenly spread sorted data.','estimate position from value\nkeep the side that can hold target'),
]
export const O = (x: string) => `O(${x})`
export const randomArray = (n: number, pattern = 'Random') => {
  const a = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * (pattern === 'Many duplicates' ? 5 : 99)))
  if (pattern === 'Sorted') a.sort((x, y) => x - y)
  if (pattern === 'Reversed') a.sort((x, y) => y - x)
  return a
}
