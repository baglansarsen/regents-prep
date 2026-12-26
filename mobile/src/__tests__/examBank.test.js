import { REGENTS_EXAMS } from '../content/regents-exams'
import a1Jun2021 from '../content/regents-exams/algebra-1/june-2021'
import { visibleQuestions, isExamListed, HIDDEN_QUESTIONS, UNLISTED_EXAMS } from '../content/regents-exams/hiddenQuestions'
import { SUBJECTS } from '../content/subjects'
import { getSubjectData } from '../utils/subjectData'
import answerKeys from './fixtures/examAnswerKeys.json'

// June 2021 Algebra I is offered in the picker but is not in the registry.
const EXAMS = [...Object.values(REGENTS_EXAMS).flat(), a1Jun2021]
const visible = EXAMS.flatMap((exam) => visibleQuestions(exam).map((q) => ({ id: `${exam.id}#${q.number}`, q })))
const multipleChoice = visible.filter(({ q }) => q.choices?.length)

// Notes left behind while the content was being generated. Students saw these.
const WORKING_NOTES = /wait, |re-?checking:|\bOCR\b|garbled|\(index \d\)|blank in (?:the|this) data|misaligned|closest (?:choice|answer) is/i
// Text from the next part of the paper that ran into an answer choice.
const PAPER_FURNITURE = /_{5}|Regents Exam in|\[OVER\]|GO ON TO|Write your answers|Short-Essay Questions/

describe('exam bank', () => {
  it('has usable choices and a valid answer for every visible multiple-choice question', () => {
    const broken = multipleChoice.filter(({ q }) => {
      const choices = q.choices.map((c) => String(c ?? '').trim())
      return choices.includes('') || new Set(choices).size !== choices.length || !(q.correct in choices)
    })
    expect(broken.map(({ id }) => id)).toEqual([])
  })

  it('shows no working notes or stray paper text', () => {
    const notes = visible.filter(({ q }) => WORKING_NOTES.test([q.explanation, q.diveDeep, q.modelAnswer].join(' ')))
    const stray = multipleChoice.filter(({ q }) => PAPER_FURNITURE.test(q.choices.join(' ')))
    expect(notes.map(({ id }) => id)).toEqual([])
    expect(stray.map(({ id }) => id)).toEqual([])
  })

  it('shows no raw line-break or tab codes', () => {
    const raw = visible.filter(({ q }) => /\\[ntu]/.test([q.context, q.text, ...(q.choices ?? [])].join(' ')))
    expect(raw.map(({ id }) => id)).toEqual([])
  })

  it('names the marked answer when an explanation gives letters', () => {
    const wrong = multipleChoice.filter(({ q }) => {
      const text   = `${q.explanation ?? ''} ${q.diveDeep ?? ''}`
      const letter = 'ABCDE'[q.correct]
      const right  = [...text.matchAll(/\bChoice ([A-E]) is (?:the )?correct/g)].map((m) => m[1])
      const not    = [...text.matchAll(/\bchoice ([A-E]) is (?:incorrect|wrong)/gi)].map((m) => m[1])
      return right.some((l) => l !== letter) || not.includes(letter) || /\bchoices? \(?0/i.test(text)
    })
    expect(wrong.map(({ id }) => id)).toEqual([])
  })

  it('does not give the answer away in the choices', () => {
    const told = multipleChoice.filter(({ q }) => /\((?:in)?correct\b/i.test(q.choices.join(' ')))
    expect(told.map(({ id }) => id)).toEqual([])
  })

  // The fixture holds the answers as checked against the official scoring keys.
  // If this fails, check the question on the paper before changing the fixture.
  it('keeps the checked answers', () => {
    const answers = {}
    for (const exam of EXAMS) {
      const mc = visibleQuestions(exam).filter((q) => q.choices?.length)
      if (mc.length) answers[exam.id] = mc.map((q) => `${q.number}:${q.correct + 1}`).join(' ')
    }
    expect(answers).toEqual(answerKeys)
  })
})

describe('hidden questions', () => {
  it('only names exams and questions that exist', () => {
    const byId = Object.fromEntries(EXAMS.map((e) => [e.id, e]))
    for (const [id, spec] of Object.entries(HIDDEN_QUESTIONS)) {
      expect(byId[id]).toBeDefined()
      if (spec === 'all') expect(visibleQuestions(byId[id])).toEqual([])
      else expect(spec).toMatch(/^\d+(-\d+)?(,\d+(-\d+)?)*$/)
    }
    for (const id of UNLISTED_EXAMS) expect(byId[id]).toBeDefined()
  })

  it('filters single numbers and ranges', () => {
    const exam = { id: 'a1-aug-2023', questions: [9, 10, 24, 25, 30, 37].map((number) => ({ number })) }
    expect(visibleQuestions(exam).map((q) => q.number)).toEqual([9, 24])
    expect(isExamListed(exam)).toBe(false)
    expect(visibleQuestions({ id: 'not-listed-anywhere', questions: [{ number: 1 }] })).toHaveLength(1)
  })

  it('never reach lessons', () => {
    const hidden = new Set(
      EXAMS.flatMap((exam) => {
        const shown = new Set(visibleQuestions(exam))
        return exam.questions.filter((q) => !shown.has(q)).map((q) => `${q.text}|${q.explanation}`)
      })
    )
    const shown = new Set(visible.map(({ q }) => `${q.text}|${q.explanation}`))
    const leaked = Object.values(SUBJECTS).map(getSubjectData)
      .flatMap((sd) => sd.questions ?? [])
      .map((q) => `${q.text}|${q.explanation}`)
      .filter((key) => hidden.has(key) && !shown.has(key))
    expect(leaked).toEqual([])
  })

  it('leave every lesson with questions to answer', () => {
    const thin = Object.values(SUBJECTS).flatMap((subject) => {
      const { UNITS = [], getLessonQuestions } = getSubjectData(subject)
      return UNITS.flatMap((unit) =>
        Array.from({ length: unit.lessonCount }, (_, i) => getLessonQuestions(unit.topic, i, unit.lessonCount).length)
          .filter((count) => count < 3)
          .map((count) => `${unit.id}: ${count}`)
      )
    })
    expect(thin).toEqual([])
  })
})
