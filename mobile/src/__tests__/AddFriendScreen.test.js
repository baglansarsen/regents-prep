// A wrong code used to show "not found" and "request sent" together, and the
// same code could be sent twice.
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'

const mockCodes = { FRIEND: { uid: 'u2' } }
const mockAdd = jest.fn(() => Promise.resolve())
let mockSentDocs = []
jest.mock('../firebase', () => ({ db: {} }))
jest.mock('firebase/firestore', () => ({
  doc: (_, ...path) => path, collection: (_, ...path) => path, query: (...parts) => parts,
  where: (field) => field, orderBy: jest.fn(), limit: jest.fn(), serverTimestamp: jest.fn(),
  setDoc: jest.fn(() => Promise.resolve()), deleteDoc: jest.fn(), updateDoc: jest.fn(),
  addDoc: (...a) => mockAdd(...a),
  getDoc: jest.fn((path) => {
    const data = path[0] === 'friendCodes' ? mockCodes[path[1]] : { friendCode: 'MYCODE' }
    return Promise.resolve({ exists: () => !!data, data: () => data })
  }),
  getDocs: jest.fn((q) => Promise.resolve({
    docs: q.includes('fromUid') ? mockSentDocs.map((d) => ({ id: 'r', data: () => d })) : [],
  })),
}))
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View }
})
jest.mock('../context/ThemeContext', () => {
  const C = new Proxy({}, { get: () => '#123456' })
  return { useTheme: () => ({ C }) }
})
jest.mock('../context/AuthContext', () => ({ useAuthContext: () => ({ user: { uid: 'u1' } }) }))

import AddFriendScreen from '../screens/AddFriendScreen'

async function send(code) {
  await render(<AddFriendScreen navigation={{ goBack: jest.fn() }} />)
  await fireEvent.changeText(screen.getByPlaceholderText('ABC123'), code)
  await fireEvent.press(screen.getByText('Send Request'))
}

beforeEach(() => { mockAdd.mockClear(); mockSentDocs = [] })

test('a wrong code shows only the error', async () => {
  await send('NOSUCH')
  expect(screen.getByText(/Friend code not found/)).toBeTruthy()
  expect(screen.queryByText(/Friend request sent/)).toBeNull()
  expect(mockAdd).not.toHaveBeenCalled()
})

test('a right code sends one request', async () => {
  await send('FRIEND')
  expect(screen.getByText(/Friend request sent/)).toBeTruthy()
  expect(mockAdd).toHaveBeenCalledTimes(1)
})

test('a code already sent is not sent again', async () => {
  mockSentDocs = [{ fromUid: 'u1', toUid: 'u2' }]
  await send('FRIEND')
  expect(screen.getByText(/already sent/)).toBeTruthy()
  expect(mockAdd).not.toHaveBeenCalled()
})

test("shows the student's own code", async () => {
  await render(<AddFriendScreen navigation={{ goBack: jest.fn() }} />)
  expect(await screen.findByText('MYCODE')).toBeTruthy()
})
