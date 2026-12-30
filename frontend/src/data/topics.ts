export type Topic = { id: string; name: string; kind: 'Graphs'|'Trees'|'Greedy'|'Dynamic programming'; link: string; about: string; code: string; best: string; average: string; worst: string; space: string; use: string }
type Row = [string, string, string, string, string, string, string, string]
const make = (kind: Topic['kind'], link: (name: string) => string) => ([id, name, about, code, times, space, use, mode]: Row): Topic => {
  const [best, average, worst] = times.split('|')
  return { id, name, kind, link: link(mode || name), about, code, best, average, worst, space, use }
}
const graph = make('Graphs', m => `/graphs?mode=${m}`), tree = make('Trees', k => `/structures?kind=${k}`)
const same = (x: string) => `${x}|${x}|${x}`

export const topics: Topic[] = [
  graph(['bfs','BFS','Explore a graph level by level, nearest nodes first.','put start in a queue\nwhile queue is not empty:\n  take the front node\n  add unseen neighbours','1|V + E|V + E','V','Fewest-edge paths.','']),
  graph(['dfs','DFS','Follow one path as far as it goes, then back up.','visit(node):\n  mark node\n  for each unmarked neighbour:\n    visit(neighbour)','1|V + E|V + E','V','Cycle detection and connected parts.','']),
  graph(['dijkstra','Dijkstra','Shortest paths from one start when no weight is negative.','start distance = 0\nrepeat:\n  settle the closest open node\n  improve its neighbours','(V + E) log V|(V + E) log V|(V + E) log V','V','Route planning. Bounds assume a binary heap; the explorer here uses a simpler scan.','']),
  graph(['bellman','Bellman-Ford','Shortest paths that allow negative weights.','repeat V - 1 times:\n  relax every edge\nif an edge still improves: negative cycle','E|V E|V E','V','Detecting negative cycles.','']),
  graph(['floyd','Floyd-Warshall','Shortest distance between every pair of nodes.','for k, i, j:\n  d[i][j] = min(d[i][j], d[i][k] + d[k][j])',same('V³'),'V²','Small, dense graphs.','']),
  graph(['prim',"Prim's algorithm",'Grow a minimum spanning tree from one node.','tree = {start}\nrepeat:\n  add the cheapest edge leaving the tree',same('E log V'),'V + E','Network design. Bounds assume a heap; the explorer scans edges.','Prim']),
  graph(['kruskal',"Kruskal's algorithm",'Build a minimum spanning forest from the cheapest edges.','sort edges by weight\nfor each edge:\n  keep it if it makes no cycle',same('E log E'),'V + E','Network design on sparse graphs.','Kruskal']),
  graph(['topo','Topological sort','Order a directed graph so every edge points forward.','take nodes with no incoming edge\nremove their edges\nrepeat',same('V + E'),'V','Course prerequisites and build order. The explorer scans edges, so it is slower.','']),
  tree(['inorder','Inorder traversal','Visit left, node, then right.','inorder(left)\nvisit node\ninorder(right)',same('n'),'h','Sorted output from a search tree.','Binary search tree']),
  tree(['preorder','Preorder traversal','Visit the node before its children.','visit node\npreorder(left)\npreorder(right)',same('n'),'h','Copying a tree.','Binary search tree']),
  tree(['postorder','Postorder traversal','Visit the children before the node.','postorder(left)\npostorder(right)\nvisit node',same('n'),'h','Deleting a tree.','Binary search tree']),
  tree(['bst','Binary search tree','Smaller values go left and larger values go right.','compare with node\ngo left or right\nrepeat until found or empty','1|log n|n','n','Ordered data that changes.','']),
  tree(['avl','AVL tree','A search tree that rotates to stay balanced.','insert as in a search tree\nif heights differ by 2: rotate','1|log n|log n','n','Fast lookups with a guaranteed bound. Figures are for search.','']),
  tree(['heapops','Heap operations','A tree where each parent beats its children.','insert: add at end, sift up\nremove top: move last to top, sift down','1|log n|log n','n','Priority queues. Figures are for insert.','Min heap']),
]

const technique = (kind: Topic['kind'], id: string, name: string, about: string, code: string, time: string, space: string, use: string, run: string): Topic =>
  ({ id, name, kind, about, code, best: time, average: time, worst: time, space, use, link: `/techniques?t=${run}` })
topics.push(
  technique('Dynamic programming', 'fibonacci', 'Fibonacci', 'Build each number from the two before it, remembering results.', 'F[0] = 0, F[1] = 1\nfor i from 2: F[i] = F[i-1] + F[i-2]', 'n', 'n', 'A first look at memoization.', 'fib'),
  technique('Dynamic programming', 'knapsack', '0/1 knapsack', 'Pick items for the best value without exceeding a weight limit.', 'for each item, capacity:\n  best = max(skip, take)', 'nW', 'nW', 'Budgeting and resource choice.', 'knapsack'),
  technique('Dynamic programming', 'lcs', 'Longest common subsequence', 'Find the longest sequence of letters both words share, in order.', 'if letters match: diagonal + 1\nelse: max(up, left)', 'nm', 'nm', 'File comparison.', 'lcs'),
  technique('Greedy', 'activity', 'Activity selection', 'Fit the most activities by taking the earliest finish each time.', 'sort by finish\ntake each activity that starts after the last one ends', 'n log n', 'n', 'Scheduling.', 'activity'),
)
