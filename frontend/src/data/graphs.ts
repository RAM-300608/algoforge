export type Edge = { a: string; b: string; w: number }

// Kruskal: take the cheapest edge that does not close a loop.
export function kruskal(edges: Edge[]): Edge[] {
  const parent: Record<string, string> = {}
  const root = (n: string): string => (parent[n] ??= n) === n ? n : root(parent[n])
  return [...edges].sort((x, y) => x.w - y.w).filter(e => {
    const a = root(e.a), b = root(e.b)
    if (a === b) return false
    parent[a] = b
    return true
  })
}
// Prim: grow one tree from the start, always adding the cheapest edge that reaches a new node.
export function prim(edges: Edge[], start: string): Edge[] {
  const seen = new Set([start]), picked: Edge[] = []
  for (;;) {
    const e = edges.filter(e => seen.has(e.a) !== seen.has(e.b)).sort((x, y) => x.w - y.w)[0]
    if (!e) return picked
    seen.add(e.a); seen.add(e.b); picked.push(e)
  }
}
// Topological order for edges read as a -> b. Returns null when there is a cycle.
export function topological(edges: Edge[]): string[] | null {
  const nodes = [...new Set(edges.flatMap(e => [e.a, e.b]))], order: string[] = []
  const waiting = Object.fromEntries(nodes.map(n => [n, edges.filter(e => e.b === n).length]))
  const ready = nodes.filter(n => !waiting[n])
  while (ready.length) {
    const n = ready.shift()!
    order.push(n)
    edges.filter(e => e.a === n).forEach(e => { if (--waiting[e.b] === 0) ready.push(e.b) })
  }
  return order.length === nodes.length ? order : null
}

// Bellman-Ford: directed edges, negative weights allowed. Returns null on a reachable negative cycle.
export function bellmanFord(edges: Edge[], start: string): Record<string, number> | null {
  const dist: Record<string, number> = { [start]: 0 }
  const nodes = new Set(edges.flatMap(e => [e.a, e.b]))
  for (let round = 0; round < nodes.size; round++) {
    let changed = false
    for (const { a, b, w } of edges)
      if (a in dist && dist[a] + w < (dist[b] ?? Infinity)) { dist[b] = dist[a] + w; changed = true }
    if (!changed) return dist
  }
  return null
}
// Floyd-Warshall: shortest distance between every pair, letting one more node be a stopover each round.
export function floydWarshall(edges: Edge[], nodes: string[]): number[][] | null {
  const d = nodes.map((_, i) => nodes.map((_, j) => i === j ? 0 : Infinity))
  for (const { a, b, w } of edges) { const i = nodes.indexOf(a), j = nodes.indexOf(b); d[i][j] = Math.min(d[i][j], w) }
  for (let k = 0; k < nodes.length; k++)
    for (let i = 0; i < nodes.length; i++)
      for (let j = 0; j < nodes.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j])
  return d.some((row, i) => row[i] < 0) ? null : d
}
