/**
 * Reggie answers taps and coaches the "Learn it first" question.
 */
import React from 'react'
import { AccessibilityInfo, Animated } from 'react-native'
import { render, screen, act, fireEvent } from '@testing-library/react-native'

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }
})
jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: new Proxy({}, { get: () => '#123456' }) }) }))

const { POSES, reggieLayer, withGradientId } = require('../components/reggie/reggieCharacter')
const { ENTER, FIDGETS, POKES, DIZZY, REST, makeJoints } = require('../motion/reggieMoves')
const { homeLines, quizTips, DIZZY_LINE } = require('../utils/reggieLines')
const { getSubjectData } = require('../utils/subjectData')
const AnimatedReggie = require('../motion/AnimatedReggie').default
const PathReggie = require('../components/PathReggie').default
const LearnScreen = require('../screens/LearnScreen').default

let reduceMotion
beforeEach(() => {
  reduceMotion = false
  jest.useFakeTimers()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(async () => reduceMotion)
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove: jest.fn() })
})
afterEach(() => jest.useRealTimers())

describe('moves', () => {
  test('every pose has an entrance and every part it wears can be drawn', () => {
    for (const [name, pose] of Object.entries(POSES)) {
      expect(ENTER[name]).toBeInstanceOf(Function)
      for (const arm of [pose.armL, pose.armR]) expect(reggieLayer('arm', arm)).toContain('<path')
    }
  })

  test('moves only use joints Reggie has, so all of them return to rest', () => {
    const moves = [...Object.values(ENTER), ...Object.values(FIDGETS).flat(), ...POKES.map((p) => p.move), DIZZY.move]
    for (const move of moves) {
      for (const joint of Object.keys(move(makeJoints()))) expect(REST).toHaveProperty(joint)
    }
  })
})

test('each Reggie gets his own gradient, so a hidden one cannot blank the others', () => {
  const xml = withGradientId(reggieLayer('body'), ':r1:')
  expect(xml).toContain('id="bodyGr1"')
  expect(xml).toContain('url(#bodyGr1)')
  expect(xml).not.toContain('bodyG)')
})

test('pivots are numbers, which native reads exactly (a decimal px string is misparsed)', async () => {
  await render(<AnimatedReggie size={76} />)
  const origins = JSON.stringify(screen.toJSON()).match(/"transformOrigin":[^\]]+\]/g)
  expect(origins.length).toBeGreaterThan(4)
  for (const o of origins) expect(o).toMatch(/^"transformOrigin":\[[\d.]+,[\d.]+,0\]$/)
})

describe('taps', () => {
  const tap = async (n) => { for (let i = 0; i < n; i++) await fireEvent.press(screen.getByRole('button')) }

  test('quick taps make him dizzy once, slow ones do not', async () => {
    const onPress = jest.fn()
    await render(<AnimatedReggie onPress={onPress} />)
    await tap(5)
    expect(onPress.mock.calls.map(([kind]) => kind)).toEqual(['poke', 'poke', 'poke', 'poke', 'dizzy'])
    onPress.mockClear()
    for (let i = 0; i < 6; i++) { await tap(1); await act(async () => { jest.advanceTimersByTime(1000) }) }
    expect(onPress).not.toHaveBeenCalledWith('dizzy')
  })

  test('still answers under Reduce Motion, without starting any movement', async () => {
    reduceMotion = true
    const onPress = jest.fn()
    await render(<AnimatedReggie pose="wave" onPress={onPress} />)
    await act(async () => {})
    const loop = jest.spyOn(Animated, 'loop')
    const parallel = jest.spyOn(Animated, 'parallel')
    await tap(1)
    await act(async () => { jest.advanceTimersByTime(10000) })
    expect(onPress).toHaveBeenCalledWith('poke')
    expect(loop).not.toHaveBeenCalled()
    expect(parallel).not.toHaveBeenCalled()
  })

  test('without onPress he is not a button', async () => {
    await render(<AnimatedReggie />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('on the path, taps walk through his lines, which clear after reading time', async () => {
    await render(<PathReggie side="right" nodeSize={84} lines={['First.', 'Second.']} />)
    expect(screen.queryByText('First.')).toBeNull()
    await tap(1)
    expect(screen.getByText('First.')).toBeTruthy()
    await tap(1)
    expect(screen.getByText('Second.')).toBeTruthy()
    await act(async () => { jest.advanceTimersByTime(5000) })
    expect(screen.queryByText('Second.')).toBeNull()
    await tap(5)
    expect(screen.getByText(DIZZY_LINE)).toBeTruthy()
  })
})

describe('what he says', () => {
  const unit = getSubjectData('geometry').UNITS[0]

  test('names the next step and is honest about the streak', () => {
    const at = (o) => homeLines({ subject: 'geometry', unit, lessonIndex: 0, ...o })
    expect(at({})[0]).toMatch(/show you how it works/)          // this lesson has a Learn screen
    expect(at({ lessonIndex: unit.lessonCount })[0]).toMatch(/challenge/)
    expect(at({ streak: 0 })[1]).toMatch(/starts a new streak/)
    expect(at({ streak: 4 })[1]).toMatch(/keeps your 4-day streak/)
    expect(at({ streak: 4, studiedToday: true })[1]).toMatch(/is safe/)
  })

  test('a taught lesson repeats its own rules; others get labeled unit tips', () => {
    const learn = getSubjectData('geometry').getLearnLesson(unit.topic, 0)
    expect(quizTips('geometry', unit.topic, 0)[0]).toBe(learn.idea)
    const untaught = getSubjectData('geometry').UNITS.find((u) => !getSubjectData('geometry').getLearnLesson(u.topic, 0))
    expect(quizTips('geometry', untaught.topic, 0)[0]).toMatch(/^A tip for this unit: /)
    expect(quizTips('geometry', 'Not a topic')).toEqual([])
    expect(quizTips('geometry', null)).toEqual([])
  })
})

test('Reggie coaches the guided question through a miss to the right answer', async () => {
  const lesson = getSubjectData('geometry').getLearnLesson(getSubjectData('geometry').UNITS[0].topic, 0)
  const { tryIt } = lesson
  const wrong = tryIt.correct === 0 ? 1 : 0
  await render(<LearnScreen route={{ params: { lesson, quizParams: { questionSet: [1, 2, 3] } } }} navigation={{ replace: jest.fn(), goBack: jest.fn() }} />)
  expect(screen.getByText(/isn’t scored/)).toBeTruthy()
  await fireEvent.press(screen.getByLabelText(tryIt.choices[wrong]))
  expect(screen.getByText(`${tryIt.feedback[wrong]} Try again.`)).toBeTruthy()
  await act(async () => { jest.advanceTimersByTime(3000) })
  await fireEvent.press(screen.getByLabelText(tryIt.choices[tryIt.correct]))
  expect(screen.getByText(tryIt.feedback[tryIt.correct])).toBeTruthy()
  expect(screen.getByText('Start 3 questions')).toBeTruthy()
})
