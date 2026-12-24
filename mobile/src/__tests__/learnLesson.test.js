import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'
import LearnScreen from '../screens/LearnScreen'
import { LEARN } from '../content/algebra-1/learn'
import { LEARN as GEO_LEARN } from '../content/geometry/learn'
import { LEARN as ESS_LEARN } from '../content/earth-science/learn'
import * as algebra1 from '../content/algebra-1/index'
import * as geometry from '../content/geometry/index'
import * as earthScience from '../content/earth-science/index'
import { lessonRoute } from '../utils/openLesson'

jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: new Proxy({}, { get: () => '#000000' }) }) }))

const units = [[algebra1, LEARN], [geometry, GEO_LEARN], [earthScience, ESS_LEARN]].flatMap(([subject, learn]) =>
  Object.entries(learn).map(([topic, list]) => [topic, subject, list, subject.UNITS.find((u) => u.topic === topic)]))
const lessons = units.flatMap(([, subject, list, unit]) => list.map((lesson, i) => [lesson.title, subject, unit, i, lesson]))

describe('"Learn it first" content', () => {
  it.each(units)('covers every lesson of %s', (_, subject, list, unit) => {
    expect(list).toHaveLength(unit.lessonCount)
  })

  it.each(lessons)('%s: every practice question it names is still in the app', (_, subject, unit, i, lesson) => {
    const set = subject.getLessonQuestions(unit.topic, i, unit.lessonCount)
    expect(set).toHaveLength(lesson.practice.length + (lesson.written ? 1 : 0))
    expect(new Set(set.map((q) => q.text)).size).toBe(set.length)
  })

  it.each(lessons)('%s: the guided question has one feedback line per choice', (_, subject, unit, i, { tryIt }) => {
    expect(tryIt.feedback).toHaveLength(tryIt.choices.length)
    expect(tryIt.choices[tryIt.correct]).toBeTruthy()
  })
})

describe('Earth and Space Sciences lessons', () => {
  const [topic] = Object.keys(ESS_LEARN)

  it('teaches and asks every question in the unit exactly once', () => {
    const asked = ESS_LEARN[topic].flatMap((_, i) => earthScience.getLessonQuestions(topic, i, 3)).map((q) => q.text)
    const unit = [...earthScience.getByTopic(topic), ...earthScience.getWritten(topic)].map((q) => q.text)
    expect([...asked].sort()).toEqual([...unit].sort())
  })

  it('marks questions we wrote, and only those, as not from a past exam', () => {
    const { STARS_BIG_BANG, HAZARDS, CLIMATE_CHANGE, ROCKS } = earthScience.TOPICS
    for (const t of [STARS_BIG_BANG, HAZARDS, CLIMATE_CHANGE]) {
      expect(earthScience.getByTopic(t).every((q) => q.original)).toBe(true)
    }
    expect(earthScience.getByTopic(ROCKS).some((q) => q.original)).toBe(false)
    expect(earthScience.getExamContextQuestions(STARS_BIG_BANG)).toEqual([])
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
  const lesson = LEARN[topic][0]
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
