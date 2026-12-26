// Failing a Skip Challenge used to crash the app: an effect was declared after
// the failed screen's early return, so React saw fewer hooks than before.
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }
})
jest.mock('../context/ThemeContext', () => {
  const C = new Proxy({}, { get: () => '#123456' })
  return { useTheme: () => ({ C }) }
})

import AsyncStorage from '@react-native-async-storage/async-storage'
import SkipChallengeScreen from '../screens/SkipChallengeScreen'
import { skipUnlocksKey } from '../utils/storageKeys'

const questions = [1, 2, 3].map((n) => ({
  id: n, text: `Question ${n}`, choices: ['right', 'wrong', 'other', 'last'], correct: 0, explanation: 'why',
}))
const params = { topic: 'Unit 2', prereqTopic: 'Unit 1', questions, subject: 'geometry' }

async function play(choice) {
  await render(<SkipChallengeScreen route={{ params }} navigation={{ goBack: jest.fn(), replace: jest.fn() }} />)
  for (let i = 0; i < questions.length; i++) {
    await fireEvent.press(screen.getByText(choice))
    await fireEvent.press(screen.getByText(/continue|next|see results|finish/i))
  }
}

test('three mistakes show the failed screen', async () => {
  await play('wrong')
  expect(screen.getByText('Challenge Failed')).toBeTruthy()
  expect(await AsyncStorage.getItem(skipUnlocksKey('geometry'))).toBeNull()
})

test('passing saves the unlock', async () => {
  await play('right')
  expect(JSON.parse(await AsyncStorage.getItem(skipUnlocksKey('geometry')))).toEqual(['Unit 2'])
})
