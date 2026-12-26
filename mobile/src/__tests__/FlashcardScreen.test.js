// Flash cards were broken three ways: English, Global and US History found no
// cards, cards without an id were all rated at once, and the deck was rebuilt
// after every rating, so every second card was skipped.
import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View }
})
jest.mock('../context/ThemeContext', () => {
  const C = new Proxy({}, { get: () => '#123456' })
  return { useTheme: () => ({ C }) }
})
jest.mock('../context/AuthContext', () => ({ useAuthContext: () => ({ user: { uid: 'u1' } }) }))
jest.mock('../utils/haptics', () => ({ hapticTick: jest.fn(), hapticSuccess: jest.fn(), hapticWarning: jest.fn() }))

import FlashcardScreen from '../screens/FlashcardScreen'
import { getSubjectData } from '../utils/subjectData'
import { SUBJECTS } from '../content/subjects'

beforeEach(async () => { await AsyncStorage.clear(); jest.clearAllMocks() })

const subjects = Object.values(SUBJECTS).filter((id) => getSubjectData(id).flashcards?.length)

test.each(subjects)('%s: every card in a unit is shown once and rated on its own', async (subject) => {
  const all   = getSubjectData(subject).flashcards
  // a unit with several cards, so a skipped one shows
  const topic = all.find((c, i) => all.findIndex((d) => d.topic === c.topic) !== i).topic
  const cards = all.filter((c) => c.topic === topic)
  expect(cards.length).toBeGreaterThan(1)

  const goBack = jest.fn()
  await render(<FlashcardScreen route={{ params: { topic, subject } }} navigation={{ goBack }} />)
  await act(async () => {})

  for (const card of cards) {
    const front = card.term ?? card.front
    expect(screen.getAllByText(front).length).toBeGreaterThan(0)
    await fireEvent.press(screen.getAllByText(front)[0])
    await fireEvent.press(screen.getByText('Good'))
  }
  expect(goBack).toHaveBeenCalledTimes(1)

  const calls = AsyncStorage.setItem.mock.calls
  expect(Object.keys(JSON.parse(calls[calls.length - 1][1]))).toHaveLength(cards.length)
})
