import { useEffect, useState } from 'react'
import { api, getToken } from '../data/api'

// [topic, question, options, index of the answer, why]
const questions: [string, string, string[], number, string][] = [
  ['Searching', 'What does binary search need?', ['Sorted data', 'Unique values', 'A linked list'], 0, 'It discards half the range, which only works when data is in order.'],
  ['Sorting', 'Worst case of quick sort?', ['O(n log n)', 'O(n²)', 'O(n)'], 1, 'Very uneven partitions lead to quadratic work.'],
  ['Data structures', 'Which one is first in, first out?', ['Stack', 'Heap', 'Queue'], 2, 'A queue serves the oldest item first.'],
  ['Trees', 'Inorder traversal of a binary search tree gives?', ['Level order', 'Sorted order', 'Reverse order'], 1, 'It visits left, node, then right.'],
  ['Graphs', 'Which finds shortest paths with non-negative weights?', ['Dijkstra', 'DFS', 'Topological sort'], 0, 'Dijkstra settles the closest node first.'],
  ['Complexity', 'Time complexity of merge sort?', ['O(n)', 'O(n²)', 'O(n log n)'], 2, 'There are log n levels of merging, each doing n work.'],
  ['Searching', 'Average comparisons of linear search grow like?', ['O(log n)', 'O(n)', 'O(1)'], 1, 'On average it checks about half the items.'],
  ['Searching', 'Jump search usually jumps by?', ['The square root of n', 'Half of n', 'Two items'], 0, 'That balances jumping and scanning.'],
  ['Sorting', 'Which of these sorts is stable as usually written?', ['Heap sort', 'Quick sort', 'Merge sort'], 2, 'Equal items keep their order when merging.'],
  ['Sorting', 'Which is fast on nearly sorted data?', ['Selection sort', 'Insertion sort', 'Heap sort'], 1, 'Each item only moves a short way.'],
  ['Data structures', 'Which structure works last in, first out?', ['Stack', 'Queue', 'Graph'], 0, 'The newest item leaves first.'],
  ['Data structures', 'Where is the smallest item in a min heap?', ['A random leaf', 'The root', 'The last slot'], 1, 'Every parent is no larger than its children.'],
  ['Trees', 'What keeps an AVL tree balanced?', ['Hashing', 'Sorting the leaves', 'Rotations'], 2, 'Rotations fix height differences.'],
  ['Trees', 'Which traversal visits the root first?', ['Preorder', 'Inorder', 'Postorder'], 0, 'Pre means before the children.'],
  ['Graphs', 'Which structure does BFS use?', ['Stack', 'Queue', 'Heap'], 1, 'A queue keeps level order.'],
  ['Graphs', 'A topological order needs the graph to be?', ['Weighted', 'Undirected', 'Directed with no cycle'], 2, 'A cycle has no valid first item.'],
  ['Complexity', 'Which grows fastest?', ['O(2ⁿ)', 'O(n²)', 'O(n log n)'], 0, 'Exponential growth overtakes any polynomial.'],
  ['Complexity', 'Big-Omega describes a?', ['Upper bound', 'Lower bound', 'Memory limit'], 1, 'It bounds growth from below.'],
]
const load = (): { score: number; at: number; topic?: string; total?: number }[] => { try { return JSON.parse(localStorage.getItem('algoforge-quiz') || '[]') } catch { return [] } }

export default function Quiz() {
  const [answers, setAnswers] = useState<Record<number, number>>({}), [left, setLeft] = useState<number | null>(null), [done, setDone] = useState(false)
  const [topic, setTopic] = useState('All topics')
  const [all, setAll] = useState(questions)
  useEffect(() => {
    api('/content/questions').then((rows: { topic: string; question: string; options: string[]; answer: number; why: string }[]) =>
      setAll([...questions, ...rows.map(r => [r.topic, r.question, r.options, r.answer, r.why] as (typeof questions)[number])])).catch(() => {})
  }, [])
  const chosen = all.filter(q => topic === 'All topics' || q[0] === topic)
  const score = chosen.filter((q, i) => answers[i] === q[3]).length
  const finish = () => { setDone(true); if (getToken()) api('/quiz-attempts', { topic, score, total: chosen.length }).catch(() => {}); try { localStorage.setItem('algoforge-quiz', JSON.stringify([{ score, at: Date.now(), topic, total: chosen.length }, ...load()].slice(0, 20))) } catch { /* storage blocked */ } }
  useEffect(() => {
    if (left === null || done) return
    if (left === 0) return finish()
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left, done])
  const start = () => { setAnswers({}); setDone(false); setLeft(chosen.length * 15) }
  if (left === null) return (<><h1>Quiz</h1><p>Pick a topic. You get 15 seconds per question, and a wrong answer is just something to learn.</p><select className="field" aria-label="Topic" value={topic} onChange={e => setTopic(e.target.value)}>{['All topics', ...new Set(all.map(q => q[0]))].map(t => <option key={t}>{t}</option>)}</select> <button className="btn" onClick={start}>Start quiz</button>
    <ul className="text-dim">{load().map(h => <li key={h.at}>{h.topic ?? 'All topics'}: {h.score} of {h.total ?? 6} on {new Date(h.at).toLocaleString()}</li>)}</ul></>)
  return (<>
    <h1>Quiz</h1>
    <p className="font-mono text-soft" aria-live="polite">{done ? `You got ${score} of ${chosen.length}.` : `${left}s left, ${Object.keys(answers).length} of ${chosen.length} answered`}</p>
    {chosen.map(([topic, q, options, right, why], i) => <fieldset className="card space-y-2" key={i} disabled={done}><legend className="sr-only">{q}</legend><p><b>{q}</b> <span className="text-dim text-sm">{topic}</span></p>
      {options.map((o, j) => <label key={o} className="flex gap-2"><input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} className="accent-pink" />{o}</label>)}
      {done && <p className="text-soft">{answers[i] === right ? 'Correct.' : `The answer is ${options[right]}.`} {why}</p>}</fieldset>)}
    <button className="btn" onClick={done ? start : finish}>{done ? 'Try again' : 'Finish quiz'}</button>
  </>)
}
