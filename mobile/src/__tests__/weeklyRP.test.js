/**
 * The first awards of a week: a lesson's score and its daily quest land at the
 * same moment, and both must count.
 */
import { act, renderHook, waitFor } from '@testing-library/react-native'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('../firebase', () => ({ db: {} }))
jest.mock('../utils/activityLogger', () => ({ logActivity: jest.fn() }))
jest.mock('firebase/firestore', () => {
  const docs = new Map()
  return {
    docs,
    doc: (_db, ...p) => p.join('/'),
    increment: (n) => ({ add: n }),
    // A read takes a moment, which is what let two awards overlap.
    getDoc: jest.fn(async (path) => {
      await new Promise((r) => setTimeout(r, 5))
      const data = docs.get(path)
      return { exists: () => !!data, data: () => data }
    }),
    setDoc: jest.fn(async (path, data, opts) => {
      const old = docs.get(path) ?? {}
      const next = opts?.merge ? { ...old } : {}
      for (const [k, v] of Object.entries(data)) next[k] = v?.add != null ? (old[k] ?? 0) + v.add : v
      docs.set(path, next)
    }),
  }
})

const { docs, setDoc } = require('firebase/firestore')
const { getWeekKey, resetGlobalRP, useRP } = require('../hooks/useRP')

async function open() {
  const { result } = await renderHook(() => useRP('u1'))
  await waitFor(() => expect(result.current.loaded).toBe(true))
  return result
}

beforeEach(() => { docs.clear(); setDoc.mockClear(); resetGlobalRP() })

test('two awards at once both count towards a new week', async () => {
  const result = await open()
  await act(() => Promise.all([result.current.earnRP(103), result.current.earnRP(30)]))
  expect(docs.get('users/u1/meta/weeklyXP')).toEqual({ weekKey: getWeekKey(), xp: 133 })
  expect(docs.get('leaderboard/u1')).toMatchObject({ weeklyXP: 133, xp: 133 })
  expect(result.current.weeklyRP).toBe(133)
})

test('last week is kept for the league and not added to this week', async () => {
  docs.set('users/u1/meta/weeklyXP', { weekKey: '2020-W01', xp: 500 })
  docs.set('leaderboard/u1', { weekKey: '2020-W01', weeklyXP: 500, xp: 500 })
  const result = await open()
  await act(() => Promise.all([result.current.earnRP(103), result.current.earnRP(30)]))
  expect(docs.get('users/u1/meta/weeklyXP').xp).toBe(133)
  expect(docs.get('leaderboard/u1')).toMatchObject({ weeklyXP: 133, xp: 633, lastWeekXP: 500, lastWeekKey: '2020-W01' })
})

test('an award that never reaches the server does not hold up the next one', async () => {
  const result = await open()
  await act(() => result.current.earnRP(10))
  const write = setDoc.getMockImplementation()
  let stuck = false
  setDoc.mockImplementation((path, ...rest) => {
    if (stuck || !path.endsWith('weeklyXP')) return write(path, ...rest)
    stuck = true
    return new Promise(() => {})
  })
  await act(async () => { result.current.earnRP(20); await result.current.earnRP(30) })
  expect(docs.get('leaderboard/u1').weeklyXP).toBe(60)
})
