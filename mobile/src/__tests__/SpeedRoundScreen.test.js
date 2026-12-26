// Running out of time used to pay 0 RP: the countdown ended the round with the
// score it saw when the round began.
import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react-native'

const mockEarnRP = jest.fn()
const mockLog = jest.fn()
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View }
})
jest.mock('../context/ThemeContext', () => {
  const C = new Proxy({}, { get: () => '#123456' })
  return { useTheme: () => ({ C }) }
})
jest.mock('../context/AuthContext', () => ({ useAuthContext: () => ({ user: { uid: 'u1' } }) }))
jest.mock('../hooks/useRP', () => ({ useRP: () => ({ rp: 0, earnRP: mockEarnRP }) }))
jest.mock('../hooks/useDailyStreak', () => ({ useDailyStreak: () => ({ markStudied: jest.fn() }) }))
jest.mock('../context/DoubleRPContext', () => ({ useDoubleRP: () => ({ rpMultiplier: 1 }) }))
jest.mock('../context/PetContext', () => ({
  usePetContext: () => ({ checkAndEvolve: jest.fn(), updateQuestProgress: () => Promise.resolve(null) }),
}))
jest.mock('../utils/activityLogger', () => ({ logActivity: (...a) => mockLog(...a) }))

import SpeedRoundScreen from '../screens/SpeedRoundScreen'

const questionSet = Array.from({ length: 5 }, (_, i) => ({ text: `Q${i + 1}`, choices: ['yes', 'no', 'maybe', 'never'], correct: 0 }))
const show = (qs = questionSet) => render(<SpeedRoundScreen route={{ params: { questionSet: qs, subject: 'geometry' } }} navigation={{ navigate: jest.fn() }} />)
const wait = (ms) => act(async () => { jest.advanceTimersByTime(ms) })

beforeEach(() => { jest.useFakeTimers(); mockEarnRP.mockClear(); mockLog.mockClear() })
afterEach(() => jest.useRealTimers())

test('running out of time pays for the right answers so far, once', async () => {
  await show()
  for (const choice of ['yes', 'yes', 'no']) {
    await fireEvent.press(screen.getByText(choice))
    await wait(400)
  }
  for (let i = 0; i < 61; i++) await wait(1000)
  expect(screen.getByText('2 / 3 correct')).toBeTruthy()
  expect(mockEarnRP).toHaveBeenCalledTimes(1)
  expect(mockEarnRP).toHaveBeenCalledWith(20, 1)
})

test('answering every question pays for all of them', async () => {
  await show(questionSet.slice(0, 2))
  for (let i = 0; i < 2; i++) {
    await fireEvent.press(screen.getByText('yes'))
    await wait(400)
  }
  expect(screen.getByText('2 / 2 correct')).toBeTruthy()
  expect(mockEarnRP).toHaveBeenCalledTimes(1)
  expect(mockEarnRP).toHaveBeenCalledWith(20, 1)
})
