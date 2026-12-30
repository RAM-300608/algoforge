export type Node = { v: number; l?: Node; r?: Node }
export const insert = (n: Node | undefined, v: number): Node => !n ? { v } : v < n.v ? { ...n, l: insert(n.l, v) } : v > n.v ? { ...n, r: insert(n.r, v) } : n
export const height = (n?: Node): number => n ? 1 + Math.max(height(n.l), height(n.r)) : 0
const right = (n: Node): Node => ({ ...n.l!, r: { ...n, l: n.l!.r } })
const left = (n: Node): Node => ({ ...n.r!, l: { ...n, r: n.r!.l } })
// AVL: insert as usual, then rotate if one side is two levels taller.
export function avlInsert(n: Node | undefined, v: number): Node {
  if (!n) return { v }
  if (v === n.v) return n
  const t = v < n.v ? { ...n, l: avlInsert(n.l, v) } : { ...n, r: avlInsert(n.r, v) }
  const tilt = height(t.l) - height(t.r)
  if (tilt > 1) return right(height(t.l!.l) >= height(t.l!.r) ? t : { ...t, l: left(t.l!) })
  if (tilt < -1) return left(height(t.r!.r) >= height(t.r!.l) ? t : { ...t, r: right(t.r!) })
  return t
}
export const traverse = (n: Node | undefined, order: 'pre'|'in'|'post'): number[] => {
  if (!n) return []
  const l = traverse(n.l, order), r = traverse(n.r, order)
  return order === 'pre' ? [n.v, ...l, ...r] : order === 'in' ? [...l, n.v, ...r] : [...l, ...r, n.v]
}
