import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'
import { getSubjectData } from '../utils/subjectData'
import { SUBJECT_META } from '../content/subjects'
import { REGENTS_EXAMS } from '../content/regents-exams'
import { visibleQuestions, isExamListed } from '../content/regents-exams/hiddenQuestions'
import { lessonShareCode, examShareCode, readShareCode, shareMessage, APP_STORE_URL } from '../utils/shareCode'
import ExamPickerScreen from '../screens/ExamPickerScreen'

jest.mock('@react-navigation/native', () => ({ useFocusEffect: () => {} }))
jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: new Proxy({}, { get: () => '#000000' }) }) }))
jest.mock('../context/SubjectContext', () => ({ useSubject: () => ({ subject: 'chemistry' }) }))
jest.mock('../hooks/useExamScores', () => ({ useExamScores: () => ({ scores: {}, refresh: () => {} }), loadExamAttempt: jest.fn() }))
jest.mock('../hooks/useMistakes', () => ({ useMistakes: () => ({ mistakeCount: 0, getReviewSet: () => [] }) }))

const texts = (qs) => qs.map((q) => q.text).sort()
const geometry = getSubjectData('geometry')
const play = (subject, unit, lessonIndex) => getSubjectData(subject).getLessonQuestions(unit.topic, lessonIndex, unit.lessonCount)

test.each(Object.keys(SUBJECT_META))('%s: every lesson and challenge opens with the same questions', (subject) => {
  for (const unit of getSubjectData(subject).UNITS) {
    for (let lessonIndex = 0; lessonIndex <= unit.lessonCount; lessonIndex++) {
      const questions = play(subject, unit, lessonIndex)
      if (!questions.length) continue
      const code = lessonShareCode({ subject, topic: unit.topic, lessonIndex, questions })
      expect(code).toMatch(/^[0-9A-Z]{3}-[0-9A-Z]{3}$/)
      const { quizParams } = readShareCode(code)
      expect(quizParams).toMatchObject({ subject, topic: unit.topic, lessonIndex, isChallenge: lessonIndex === unit.lessonCount })
      expect(texts(quizParams.questionSet)).toEqual(texts(questions))
    }
  }
})

test('every past exam in the picker has a code that matches only its own questions', () => {
  const codes = new Set()
  for (const [subject, exams] of Object.entries(REGENTS_EXAMS)) {
    for (const data of exams.filter(isExamListed)) {
      const label = `${data.session} ${data.year}`
      const questions = visibleQuestions(data)
      const code = examShareCode({ exam: { subject, label }, questions })
      const quiz = readShareCode(code)
      expect(quiz).toMatchObject({ kind: 'exam', subject, label })
      expect(quiz.matches(questions)).toBe(true)
      expect(quiz.matches(questions.slice(1))).toBe(false)
      codes.add(code)
    }
  }
  expect(codes.size).toBeGreaterThan(90)
})

describe('lesson codes', () => {
  const unit = geometry.UNITS[1]
  const questions = play('geometry', unit, 0)
  const code = lessonShareCode({ subject: 'geometry', topic: unit.topic, lessonIndex: 0, questions })

  test('extra easier questions asked along the way do not change the code', () => {
    const extra = play('geometry', geometry.UNITS[3], 0)
    expect(lessonShareCode({ subject: 'geometry', topic: unit.topic, lessonIndex: 0, questions: [...extra, ...questions] })).toBe(code)
  })

  test('quizzes a friend could not be given have no code', () => {
    expect(lessonShareCode({ subject: 'geometry', topic: unit.topic, lessonIndex: undefined, questions })).toBeNull()
    expect(lessonShareCode({ subject: 'geometry', topic: null, lessonIndex: 0, questions })).toBeNull()
    expect(lessonShareCode({ subject: 'geometry', topic: unit.topic, lessonIndex: 0, questions: questions.slice(1) })).toBeNull()
  })

  test('typed loosely, it still reads; mistyped, it does not open another quiz', () => {
    expect(readShareCode(` ${code.replace('-', '').toLowerCase()} `).quizParams).not.toBeNull()
    expect(readShareCode('hello')).toBeNull()
    expect(readShareCode('')).toBeNull()
    let opened = 0
    for (let i = 0; i < code.length; i++) {
      for (const c of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') {
        if (code[i] === '-' || code[i] === c) continue
        const quiz = readShareCode(code.slice(0, i) + c + code.slice(i + 1))
        // A taught lesson always asks the same questions, so some typos still open that same quiz.
        if (quiz?.quizParams && texts(quiz.quizParams.questionSet).join() !== texts(questions).join()) opened++
      }
    }
    expect(opened).toBeLessThanOrEqual(1)
  })
})

test('messages always carry the App Store link, and never regentify.com', () => {
  expect(shareMessage('Hi', 'ABC-123')).toContain('enter code ABC-123')
  for (const m of [shareMessage('Hi', 'ABC-123'), shareMessage('Hi', null)]) {
    expect(m).toContain(APP_STORE_URL)
    expect(m).not.toMatch(/regentify\.com/i)
  }
  expect(shareMessage('Hi', null)).not.toContain('code')
})

describe('entering a code on the Exams tab', () => {
  async function enter(code) {
    const navigate = jest.fn()
    await render(<ExamPickerScreen navigation={{ navigate }} />)
    await fireEvent.changeText(screen.getByLabelText('Quiz code'), code)
    await fireEvent.press(screen.getByRole('button', { name: 'Open quiz' }))
    return navigate
  }

  test('opens a lesson from another subject, teaching it first when it can', async () => {
    const unit = geometry.UNITS[0]
    const code = lessonShareCode({ subject: 'geometry', topic: unit.topic, lessonIndex: 0, questions: play('geometry', unit, 0) })
    const navigate = await enter(code)
    expect(navigate).toHaveBeenCalledWith('StudyTab', { screen: 'Learn', params: expect.objectContaining({ quizParams: expect.objectContaining({ subject: 'geometry', lessonIndex: 0 }) }) })
  })

  test('opens a past exam', async () => {
    const data = REGENTS_EXAMS.geometry.find(isExamListed)
    const label = `${data.session} ${data.year}`
    const navigate = await enter(examShareCode({ exam: { subject: 'geometry', label }, questions: visibleQuestions(data) }))
    expect(navigate).toHaveBeenCalledWith('Exam', { exam: expect.objectContaining({ label }), questions: visibleQuestions(data), subject: 'geometry' })
  })

  test('explains a code it cannot open', async () => {
    const navigate = await enter('nope')
    expect(navigate).not.toHaveBeenCalled()
    expect(screen.getByText(/doesn’t look right/)).toBeTruthy()
  })
})
