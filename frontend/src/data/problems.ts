export type Test = { args: unknown[]; expected: unknown }
export type Problem = { id: string; title: string; level: 'Easy'|'Medium'|'Hard'; text: string; starter: string; tests: Test[]; topic?: string }
const p = (id: string, title: string, level: Problem['level'], text: string, params: string, cases: [unknown[], unknown][]): Problem =>
  ({ id, title, level, text, starter: `function solve(${params}) {\n  // your code here\n}\n`, tests: cases.map(([args, expected]) => ({ args, expected })) })

export const problems: Problem[] = [
  p('sum', 'Sum of a list', 'Easy', 'Return the total of all numbers. An empty list totals 0. Up to 10,000 numbers.', 'nums', [[[[1, 2, 3]], 6], [[[]], 0], [[[-5, 5, 7]], 7]]),
  p('find', 'Find in a sorted list', 'Easy', 'Return the position of target in an ascending list of distinct numbers, or -1. Aim for O(log n).', 'nums, target', [[[[1, 3, 5, 7], 5], 2], [[[1, 3, 5, 7], 4], -1], [[[], 1], -1], [[[9], 9], 0]]),
  p('brackets', 'Balanced brackets', 'Easy', 'Given a string of ()[]{}, return true if every bracket closes in the right order.', 's', [[['([]{})'], true], [['(]'], false], [['(('], false], [[''], true]]),
  p('pair', 'Pair with a given sum', 'Medium', 'Return true if two different positions add up to target. Aim for O(n).', 'nums, target', [[[[2, 7, 11], 9], true], [[[3, 1], 6], false], [[[3, 3], 6], true], [[[], 0], false]]),
  p('islands', 'Count the islands', 'Medium', 'The grid holds 1 (land) and 0 (water). Count groups of land joined up, down, left or right.', 'grid', [[[[[1, 1, 0], [0, 0, 0], [0, 1, 1]]], 2], [[[[1, 0], [0, 1]]], 2], [[[[0]]], 0]]),
  p('middle', 'Middle of a linked list', 'Easy', 'A linked list is given as its values from head to tail. Return the middle value, taking the second one if there are two. An empty list gives null.', 'values', [[[[1, 2, 3]], 2], [[[1, 2, 3, 4]], 3], [[[]], null]]),
  p('depth', 'Depth of a binary tree', 'Easy', 'The tree is given level by level: the children of position i are at 2i+1 and 2i+2, and null means no node. Return the number of levels.', 'tree', [[[[1, 2, 3, 4]], 3], [[[]], 0], [[[1, null, 2]], 2]]),
  p('greater', 'Next greater number', 'Medium', 'For each number, return the first larger number to its right, or -1. Try a stack for O(n).', 'nums', [[[[2, 1, 3]], [3, 3, -1]], [[[5, 4]], [-1, -1]], [[[]], []]]),
  p('window', 'Sliding window maximum', 'Hard', 'Return the largest number in every window of k neighbours, where 1 <= k <= length. Aim for O(n).', 'nums, k', [[[[1, 3, -1, -3, 5], 3], [3, 3, 5]], [[[4, 2], 1], [4, 2]], [[[7, 2, 4], 3], [7]]]),
  p('route', 'Cheapest route', 'Hard', 'Nodes are 0 to n-1. Each edge is [from, to, cost] with cost >= 0, one way. Return the cheapest cost from node 0 to node n-1, or -1.', 'n, edges', [[[3, [[0, 1, 4], [1, 2, 1], [0, 2, 9]]], 5], [[2, []], -1], [[1, []], 0]]),
]

const topicOf: Record<string, string> = { sum: 'Arrays', find: 'Searching', brackets: 'Stacks', pair: 'Arrays', islands: 'Graphs', middle: 'Linked lists', depth: 'Trees', greater: 'Stacks', window: 'Queues', route: 'Graphs' }
problems.forEach(q => { q.topic = topicOf[q.id] })
