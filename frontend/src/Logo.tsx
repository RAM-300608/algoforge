import { Link } from 'react-router-dom'

// Connected nodes arranged like five petals.
export default function Logo({ compact = false }: { compact?: boolean }) {
  const petals = [[16, 4], [27.4, 12.3], [23, 25.7], [9, 25.7], [4.6, 12.3]]
  return (<Link to="/" aria-label="AlgoForge home" className="flex gap-2 items-center font-extrabold text-xl">
    <svg width="32" height="32" viewBox="0 0 32 32">{petals.map(([x, y], i) => <g key={i}><line x1="16" y1="16" x2={x} y2={y} stroke="#C66B91" /><circle cx={x} cy={y} r="3.4" fill="#E88EAF" /></g>)}<circle cx="16" cy="16" r="4" fill="#F3EDF0" /></svg>
    <span className={compact ? 'md:hidden' : ''}>Algo<span className="text-pink">Forge</span></span></Link>)
}
