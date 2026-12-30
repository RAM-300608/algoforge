import { api, getToken } from './api'

export type Submission = { id: string; verdict: string; at: number }
export const getSubmissions = (): Submission[] => { try { return JSON.parse(localStorage.getItem('algoforge-submissions') || '[]') } catch { return [] } }
export const saveSubmission = (s: Submission) => {
  if (getToken() && !s.id.startsWith('db-')) api('/submissions', { problem: s.id, verdict: s.verdict }).catch(() => { /* still saved locally */ })
  try { localStorage.setItem('algoforge-submissions', JSON.stringify([s, ...getSubmissions()].slice(0, 100))) } catch { /* storage blocked */ } }
