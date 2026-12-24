/**
 * No real name may reach a doc other students can read, and no stored real name
 * may reach a leaderboard row.
 */
const mockStore = {}
jest.mock('firebase/firestore', () => {
  const path = (...parts) => ({ path: parts.filter((p) => typeof p === 'string').join('/') })
  const snap = (p) => ({
    id: p.split('/').pop(),
    exists: () => mockStore[p] !== undefined,
    data: () => mockStore[p],
  })
  return {
    doc: (_db, ...p) => path(...p),
    collection: (_db, ...p) => path(...p),
    query: (ref) => ref,
    where: () => null,
    limit: () => null,
    getDoc: jest.fn(async (ref) => snap(ref.path)),
    getDocs: jest.fn(async (ref) => ({
      docs: Object.keys(mockStore)
        .filter((p) => p.startsWith(`${ref.path}/`) && p.split('/').length === ref.path.split('/').length + 1)
        .map(snap),
    })),
    updateDoc: jest.fn(async (ref, changes) => { Object.assign(mockStore[ref.path], changes) }),
    setDoc: jest.fn(async () => {}),
  }
})

import { renderHook, waitFor } from '@testing-library/react-native'
import { updateDoc } from 'firebase/firestore'
import { replacePublicNames } from '../utils/publicIdentity'
import { nicknameFor } from '../utils/nickname'
import { rankSchoolWeekly } from '../utils/schoolLeaderboard'
import { useFriendsLeaderboard } from '../hooks/useFriendsLeaderboard'

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k])
  updateDoc.mockClear()
})

describe('replacePublicNames', () => {
  test('swaps a stored real name for the nickname in both public docs', async () => {
    mockStore['leaderboard/u1'] = { displayName: 'Real Name', xp: 40 }
    mockStore['users/u1/meta/profile'] = { friendCode: 'ABC234' }
    mockStore['friendCodes/ABC234'] = { uid: 'u1', displayName: 'Real Name' }

    await replacePublicNames('u1')

    expect(mockStore['leaderboard/u1']).toEqual({ displayName: nicknameFor('u1'), xp: 40 })
    expect(mockStore['friendCodes/ABC234'].displayName).toBe(nicknameFor('u1'))
  })

  test('writes nothing when the name is already a nickname or there is no doc', async () => {
    mockStore['leaderboard/u1'] = { displayName: nicknameFor('u1') }
    await replacePublicNames('u1')
    await replacePublicNames('new-student')
    expect(updateDoc).not.toHaveBeenCalled()
  })
})

describe('leaderboards', () => {
  test('the school ranking ignores a stored real name', () => {
    const rows = rankSchoolWeekly([{ uid: 'a', displayName: 'Real Name', xp: 1 }], '2026-W52')
    expect(rows[0].displayName).toBe(nicknameFor('a'))
  })

  test('the friends ranking uses my own friends list, never the public doc', async () => {
    mockStore['users/me/friends/f1'] = { uid: 'f1', displayName: 'Ana' }
    mockStore['users/me/friends/f2'] = { uid: 'f2' }
    mockStore['leaderboard/f2'] = { displayName: 'Real Name', xp: 5 }
    mockStore['leaderboard/me'] = { displayName: 'My Real Name', xp: 9 }

    const { result } = await renderHook(() => useFriendsLeaderboard('me'))
    await waitFor(() => expect(result.current.weeklyRanking).toHaveLength(3))

    const names = Object.fromEntries(result.current.weeklyRanking.map((r) => [r.uid, r.displayName]))
    expect(names).toEqual({ me: nicknameFor('me'), f1: 'Ana', f2: nicknameFor('f2') })
  })
})
