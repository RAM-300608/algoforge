import { useEffect, useState, type CSSProperties } from 'react'

// Decoration only. None of this shows a real algorithm run.
const at = (left: number, top: number, seconds: number): CSSProperties => ({ left: `${left}%`, top: `${top}%`, animationDuration: `${seconds}s` })
const dots = (points: number[][], lines: number[][]) => (
  <svg width="190" height="140" fill="none" stroke="#E88EAF">
    {lines.map(([a, b], i) => <line key={i} className="glow" style={{ animationDelay: `${i * 0.7}s` }} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]} />)}
    {points.map(([x, y], i) => <circle key={i} className="glow" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r="11" fill="#C66B9133" />)}
  </svg>)

const symbols: [number, number][] = [[2, 13], [34, 15], [97, 45], [26, 90], [62, 88], [92, 70]]

export default function Wallpaper({ quiet = false }: { quiet?: boolean }) {
  const [still, setStill] = useState(() => { try { return localStorage.getItem('algoforge-still') === '1' } catch { return false } })
  useEffect(() => {
    document.documentElement.classList.toggle('still', still)
    try { localStorage.setItem('algoforge-still', still ? '1' : '0') } catch { /* storage blocked */ }
  }, [still])
  return (<>
    <div className={quiet ? 'wall quiet' : 'wall'} aria-hidden="true">
      <svg className="ribbon" viewBox="0 0 1200 600" preserveAspectRatio="none"><path d="M0 420 C250 250 450 560 750 330 S1100 180 1200 260" /><path d="M0 180 C300 320 500 40 820 190 S1100 380 1200 340" /></svg>
      <div className="float-y" style={at(46, 34, 9)}>{['push', '42', '17', '8'].map(t => <div key={t} className="brick">{t}</div>)}</div>
      <div className="float-x flex gap-1" style={at(55, 13, 14)}>{['front', '3', '9', 'rear'].map(t => <div key={t} className="brick">{t}</div>)}</div>
      <div className="float-y" style={at(82, 14, 12)}>{dots([[90, 20], [45, 70], [135, 70], [20, 120], [75, 120]], [[0, 1], [0, 2], [1, 3], [1, 4]])}</div>
      <div className="float-x" style={at(4, 85, 17)}>{dots([[15, 70], [75, 70], [135, 70]], [[0, 1], [1, 2]])}</div>
      <div className="float-y extra" style={at(76, 76, 15)}>{dots([[30, 30], [150, 20], [95, 75], [40, 120], [160, 110]], [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1]])}</div>
      <div className="float-y flex items-end gap-1 extra" style={at(40, 80, 11)}>{[30, 55, 40, 80, 65, 95].map((h, i) => <div key={i} className="brick bar" style={{ height: h, animationDelay: `${i * 0.6}s` }} />)}</div>
      {['{ }', 'O(n)', '∑', '</>', 'log n', '◇→□'].map((s, i) => <span key={s} className="float-y symbol extra" style={at(...symbols[i], 8 + i)}>{s}</span>)}
      {Array.from({ length: 14 }, (_, i) => <i key={i} className={i % 2 ? 'petal' : 'spark'} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${18 + (i % 5) * 5}s`, animationDelay: `${-i * 3}s` }} />)}
    </div>
    <button className="ghost glass fixed bottom-3 right-3 z-30 text-xs" aria-pressed={still} onClick={() => setStill(!still)}>{still ? 'Play background' : 'Pause background'}</button>
  </>)
}
