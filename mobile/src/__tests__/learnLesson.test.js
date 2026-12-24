import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'
import LearnScreen from '../screens/LearnScreen'
import { LEARN, getLearnLesson } from '../content/algebra-1/learn'
import { UNITS, getLessonQuestions } from '../content/algebra-1/units'
import { lessonRoute } from '../utils/openLesson'

jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: new Proxy({}, { get: () => '#000000' }) }) }))

const unitFor = (topic) => UNITS.find((u) => u.topic === topic)
const lessons = Object.entries(LEARN).flatMap(([topic, list]) => list.map((lesson, i) => [lesson.title, topic, i, lesson]))

describe('"Learn it first" content', () => {
  it.each(Object.keys(LEARN))('covers every lesson of %s', (topic) => {
    expect(LEARN[topic]).toHaveLength(unitFor(topic).lessonCount)
  })

  it.each(lessons)('%s: every practice question it names is still in the app', (_, topic, i, lesson) => {
    const set = getLessonQuestions(topic, i, unitFor(topic).lessonCount)
    expect(set).toHaveLength(lesson.practice.length + (lesson.written ? 1 : 0))
    expect(new Set(set.map((q) => q.text)).size).toBe(set.length)
  })

  it.each(lessons)('%s: the guided question has one feedback line per choice', (_, topic, i, { tryIt }) => {
    expect(tryIt.feedback).toHaveLength(tryIt.choices.length)
    expect(tryIt.choices[tryIt.correct]).toBeTruthy()
  })
})

describe('lessonRoute', () => {
  const topic = Object.keys(LEARN)[0]
  it('opens the teaching screen only for lessons that have one', () => {
    const base = { subject: 'algebra-1', topic, lessonIndex: 0, questionSet: [] }
    expect(lessonRoute(base)[0]).toBe('Learn')
    expect(lessonRoute({ ...base, lessonIndex: 3, isChallenge: true })[0]).toBe('Quiz')
    expect(lessonRoute({ ...base, topic: 'Quadratic Functions' })[0]).toBe('Quiz')
    expect(lessonRoute({ ...base, subject: 'chemistry' })[0]).toBe('Quiz')
  })
})

describe('LearnScreen', () => {
  const topic = Object.keys(LEARN)[0]
  const lesson = getLearnLesson(topic, 0)
  const quizParams = { questionSet: [{}, {}, {}], topic, subject: 'algebra-1', lessonIndex: 0 }
  const open = async () => {
    const navigation = { replace: jest.fn(), goBack: jest.fn() }
    await render(<LearnScreen navigation={navigation} route={{ params: { lesson, quizParams } }} />)
    return navigation
  }

  it('explains a wrong pick, lets the student retry, then starts the questions', async () => {
    const navigation = await open()
    expect(screen.queryByText('Start 3 questions')).toBeNull()

    await fireEvent.press(screen.getByLabelText('x = 10'))
    expect(screen.getByText(/divide both sides by 2/)).toBeOnTheScreen()
    expect(screen.queryByText('Start 3 questions')).toBeNull()

    await fireEvent.press(screen.getByLabelText('x = 5'))
    await fireEvent.press(screen.getByText('Start 3 questions'))
    expect(navigation.replace).toHaveBeenCalledWith('Quiz', quizParams)
  })

  it('can be skipped', async () => {
    const navigation = await open()
    await fireEvent.press(screen.getByText('Skip to questions'))
    expect(navigation.replace).toHaveBeenCalledWith('Quiz', quizParams)
  })
})
