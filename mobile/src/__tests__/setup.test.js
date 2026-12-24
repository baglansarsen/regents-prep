/**
 * First-time setup: what it teaches, what it asks for, and what it saves.
 */
import React from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }
})
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }))
jest.mock('firebase/firestore', () => ({ doc: jest.fn(), getDoc: jest.fn(async () => ({ exists: () => false })) }))
jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: require('../theme').dark }) }))
const mockAuth = { signInAsGuest: jest.fn(async () => {}), signInWithGoogle: jest.fn(async () => {}), signInWithApple: jest.fn() }
jest.mock('../hooks/useAuth', () => ({ useAuth: () => mockAuth }))
const mockSetSubject = jest.fn()
const mockGoal = { loaded: true, commitGoal: jest.fn(async () => {}) }
jest.mock('../context/SubjectContext', () => ({ useSubject: () => ({ setSubject: mockSetSubject }) }))
jest.mock('../context/GoalContext', () => ({ useGoal: () => mockGoal }))

const { getDoc } = require('firebase/firestore')
const { FIRST_LESSONS } = require('../content/firstLessons')
const { SUBJECTS } = require('../content/subjects')
const { useSetupGate } = require('../hooks/useSetupGate')
const { getUpcomingExamSessions } = require('../utils/examDates')
const { savePendingSetup, loadPendingSetup } = require('../utils/pendingSetup')
const SetupScreen = require('../screens/SetupScreen').default

const ANSWERS = { subject: 'geometry', examDateStr: '2027-06-22', target: 85 }

beforeEach(async () => {
  jest.clearAllMocks()
  mockGoal.loaded = true
  await AsyncStorage.clear()
})

describe('first lessons', () => {
  const taught = Object.values(SUBJECTS).filter((id) => id !== SUBJECTS.LIVING_ENVIRONMENT)

  it.each(taught)('%s teaches one idea, with a feedback line per choice', (id) => {
    const { title, idea, question, choices, correct, feedback } = FIRST_LESSONS[id]
    for (const text of [title, idea, question]) expect(text).toBeTruthy()
    expect(new Set(choices).size).toBe(3)
    expect(feedback).toHaveLength(3)
    feedback.forEach((line, i) => expect(line.startsWith('Yes.')).toBe(i === correct))
  })
})

describe('SetupScreen', () => {
  const press = (label) => fireEvent.press(screen.getByLabelText(label))
  const navigation = { navigate: jest.fn() }

  async function throughLesson(props) {
    await render(<SetupScreen navigation={navigation} {...props} />)
    await press('Geometry')
    const june = getUpcomingExamSessions('geometry').find((sn) => sn.label.startsWith('June'))
    await fireEvent.press(screen.getByLabelText(new RegExp(june.label)))
    return june
  }

  it('teaches before asking for an account, and saves the answers for a guest', async () => {
    const june = await throughLesson()

    await press('130°')
    expect(screen.getByText(/Add the two far angles/)).toBeOnTheScreen()
    expect(screen.queryByText('Keep going')).toBeNull()
    await press('110°')
    await fireEvent.press(screen.getByText('Keep going'))

    await press('85, Mastery')
    expect(screen.queryByText('Start without an account')).toBeNull()
    await fireEvent.press(screen.getByText('Continue'))
    await fireEvent.press(screen.getByText('Start without an account'))

    await waitFor(() => expect(mockAuth.signInAsGuest).toHaveBeenCalledTimes(1))
    expect(await loadPendingSetup()).toEqual({ subject: 'geometry', examDateStr: june.dateStr, target: 85 })
  })

  it('skips the account step for someone who has one', async () => {
    const onComplete = jest.fn()
    const june = await throughLesson({ signedIn: true, onComplete })
    await press('Skip this lesson')
    await fireEvent.press(screen.getByText('Start studying'))
    expect(onComplete).toHaveBeenCalledWith({ subject: 'geometry', examDateStr: june.dateStr, target: 75 })
  })

  it('forgets the date and the answer when the exam changes', async () => {
    await throughLesson()
    await press('110°')
    await press('Back')
    await press('Back')
    await press('Physics')
    await fireEvent.press(screen.getAllByLabelText(/days away/)[0])
    expect(screen.queryByText('Keep going')).toBeNull()
  })
})

describe('useSetupGate', () => {
  const GUEST = { uid: 'g1', isAnonymous: true }
  const STUDENT = { uid: 's1', isAnonymous: false }
  const gate = async (user) => (await renderHook((props) => useSetupGate(props.user), { initialProps: { user } })).result

  it('moves waiting answers into a new account', async () => {
    await savePendingSetup(ANSWERS)
    const result = await gate(GUEST)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.needsSetup).toBe(false)
    expect(mockSetSubject).toHaveBeenCalledWith('geometry')
    expect(mockGoal.commitGoal).toHaveBeenCalledWith('geometry', 85, null, '2027-06-22')
    expect(await loadPendingSetup()).toBeNull()
  })

  it('never replaces the exam or goal of an account that is already set up', async () => {
    await savePendingSetup(ANSWERS)
    getDoc.mockResolvedValueOnce({ exists: () => true })
    const result = await gate(STUDENT)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.needsSetup).toBe(false)
    expect(mockGoal.commitGoal).not.toHaveBeenCalled()
    await waitFor(async () => expect(await loadPendingSetup()).toBeNull())
  })

  it('waits for the saved goals to load before adding one', async () => {
    mockGoal.loaded = false
    await savePendingSetup(ANSWERS)
    const result = await gate(GUEST)
    await act(async () => { await new Promise((r) => setTimeout(r, 20)) })
    expect(result.current).toMatchObject({ loading: true, needsSetup: false })
    expect(mockGoal.commitGoal).not.toHaveBeenCalled()
  })

  it('asks a signed-in student who was never set up', async () => {
    const result = await gate(STUDENT)
    await waitFor(() => expect(result.current).toMatchObject({ loading: false, needsSetup: true }))
    await act(async () => result.current.completeSetup(ANSWERS))
    await waitFor(() => expect(result.current).toMatchObject({ loading: false, needsSetup: false }))
    expect(mockGoal.commitGoal).toHaveBeenCalledTimes(1)
  })

  it('knows a phone someone has set up before', async () => {
    const fresh = await gate(null)
    await waitFor(() => expect(fresh.current).toMatchObject({ loading: false, knownDevice: false }))
    await AsyncStorage.setItem('@subject_chosen_v1_old', '1')
    const used = await gate(null)
    await waitFor(() => expect(used.current).toMatchObject({ loading: false, knownDevice: true }))
  })
})
