import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import ExamPickerScreen from '../screens/ExamPickerScreen'

let mockSubject = 'chemistry'
jest.mock('@react-navigation/native', () => ({ useFocusEffect: () => {} }))
jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: new Proxy({}, { get: () => '#000000' }) }) }))
jest.mock('../context/SubjectContext', () => ({ useSubject: () => ({ subject: mockSubject }) }))
jest.mock('../hooks/useExamScores', () => ({ useExamScores: () => ({ scores: {}, refresh: () => {} }), loadExamAttempt: jest.fn() }))
jest.mock('../hooks/useMistakes', () => ({ useMistakes: () => ({ mistakeCount: 0, getReviewSet: () => [] }) }))

describe('exam picker', () => {
  it('leaves out unlisted exams', async () => {
    mockSubject = 'chemistry'
    await render(<ExamPickerScreen navigation={{ navigate: jest.fn() }} />)
    expect(screen.getAllByText(/^\w+ \d{4} Regents$/)).toHaveLength(1)
    expect(screen.queryByText('June 2025 Regents')).toBeNull()
  })

  it('opens an exam with only its visible questions, and shows that count', async () => {
    mockSubject = 'algebra-1'
    const navigate = jest.fn()
    await render(<ExamPickerScreen navigation={{ navigate }} />)
    expect(screen.queryByText('June 2022 Regents')).toBeNull()
    await fireEvent.press(screen.getByText('January 2020 Regents'))
    await waitFor(() => expect(navigate).toHaveBeenCalled())
    const { questions } = navigate.mock.calls[0][1]
    expect(questions.some((q) => q.number === 7)).toBe(false)
    expect(screen.getAllByText(`${questions.length} Q`).length).toBeGreaterThan(0)
  })
})
