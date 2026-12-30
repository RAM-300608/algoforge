// Real activity, saved in this browser. A backend can replace this file later.
import { api, getToken } from './api'

export type Activity = { text: string; kind: 'view'|'run'|'bench'; id: string; at: number }
export const getActivity = (): Activity[] => { try { return JSON.parse(localStorage.getItem('algoforge') || '[]') } catch { return [] } }
export const log = (a: Omit<Activity,'at'>) => {
  if (getToken()) api('/activity', { kind: a.kind, algorithm: a.id, text: a.text }).catch(() => { /* still saved locally */ })
  try { localStorage.setItem('algoforge', JSON.stringify([{ ...a, at: Date.now() }, ...getActivity()].slice(0, 200))) } catch { /* storage blocked */ } }
