import { getSubjectData } from './subjectData'
import { PICKS, withLessonPick } from '../content/_shared/lessonPick'

/**
 * Quiz codes: six characters on a share card that open the same questions in a
 * friend's app. The code itself says which quiz it is, so it needs no server,
 * no account and no connection, and holds nothing about the student.
 *
 * 30 bits: subject 4 · kind 1 · quiz 13 · check 12
 *   lesson quiz:  unit 5 · lesson 3 · pick 5 (see content/_shared/lessonPick.js)
 *   exam quiz:    year 5 · session 2 · unused 6
 * The check is a hash of the questions. It catches typos, and refuses a code
 * from an app version whose questions differ instead of opening another quiz.
 */
export const APP_STORE_URL = 'https://apps.apple.com/app/id6776260260'

// Positions are part of every shared code: only ever add to the end.
const SUBJECT_ORDER = [
  'living-environment', 'earth-science', 'chemistry', 'physics', 'algebra-1', 'algebra-2',
  'geometry', 'life-science', 'english', 'global-history', 'us-history', 'basic-math',
]
const SESSIONS = ['January', 'June', 'August']
const FIRST_YEAR = 2010
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'   // no I, L, O or U
const LENGTH = 6

/** 12-bit hash of a question set, whatever order it is in. */
function checkOf(questions) {
  let h = 0x811c9dc5
  for (const ch of questions.map((q) => q.text).sort().join('\n')) {
    h = Math.imul(h ^ ch.codePointAt(0), 0x01000193)
  }
  return (h ^ (h >>> 12) ^ (h >>> 24)) & 0xfff
}

function toCode(subject, kind, quiz, questions) {
  const s = SUBJECT_ORDER.indexOf(subject)
  if (s < 0) return null
  let n = ((s << 1 | kind) << 13 | quiz) << 12 | checkOf(questions)
  let out = ''
  for (let i = 0; i < LENGTH; i++) { out = ALPHABET[n & 31] + out; n >>>= 5 }
  return `${out.slice(0, 3)}-${out.slice(3)}`
}

const lessonQuestions = (subject, unit, lessonIndex, pick) =>
  withLessonPick(pick, () => getSubjectData(subject).getLessonQuestions(unit.topic, lessonIndex, unit.lessonCount))

/**
 * The code for a finished lesson or unit challenge, from the questions the
 * student was asked. Null for quizzes no friend could be given: mixed practice,
 * a review of the student's own mistakes, the daily trap.
 */
export function lessonShareCode({ subject, topic, lessonIndex, questions }) {
  if (!SUBJECT_ORDER.includes(subject) || lessonIndex == null) return null
  const units = getSubjectData(subject).UNITS ?? []
  const unitIndex = units.findIndex((u) => u.topic === topic)
  const unit = units[unitIndex]
  if (!unit || unitIndex > 31 || lessonIndex > Math.min(unit.lessonCount, 7)) return null
  // The student may have been asked extra easier questions along the way.
  // Count them: a few English questions have the same wording.
  const count = (list, text) => list.filter((q) => q?.text === text).length
  for (let pick = 0; pick < PICKS; pick++) {
    const set = lessonQuestions(subject, unit, lessonIndex, pick)
    if (set.length && set.every((q) => count(questions, q.text) >= count(set, q.text))) {
      return toCode(subject, 0, (unitIndex << 3 | lessonIndex) << 5 | pick, set)
    }
  }
  return null
}

/** The code for a past exam. `exam.label` is its session, e.g. "June 2024". */
export function examShareCode({ exam, questions }) {
  const [session, year] = (exam?.label ?? '').split(' ')
  const s = SESSIONS.indexOf(session)
  const y = Number(year) - FIRST_YEAR
  if (s < 0 || !(y >= 0 && y < 32) || !questions?.length) return null
  return toCode(exam.subject, 1, (y << 2 | s) << 6, questions)
}

/**
 * Read a typed code. Returns null when it can't be one, otherwise
 *   { kind: 'lesson', quizParams } | { kind: 'exam', subject, label, matches }
 * quizParams is null when this app has no such quiz. For an exam, the caller
 * finds the exam and passes its questions to matches().
 */
export function readShareCode(text) {
  const chars = String(text ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '')
    .replace(/[IL]/g, '1').replace(/O/g, '0')
  if (chars.length !== LENGTH || [...chars].some((c) => !ALPHABET.includes(c))) return null
  const n = [...chars].reduce((acc, c) => acc << 5 | ALPHABET.indexOf(c), 0)
  const check = n & 0xfff
  const quiz = n >>> 12 & 0x1fff
  const subject = SUBJECT_ORDER[n >>> 26]
  if (!subject) return null

  if (n >>> 25 & 1) {
    const session = SESSIONS[quiz >>> 6 & 3]
    if (!session) return null
    return {
      kind: 'exam', subject, label: `${session} ${FIRST_YEAR + (quiz >>> 8)}`,
      matches: (questions) => checkOf(questions) === check,
    }
  }

  const unit = (getSubjectData(subject).UNITS ?? [])[quiz >>> 8]
  const lessonIndex = quiz >>> 5 & 7
  const questionSet = unit && lessonIndex <= unit.lessonCount
    ? lessonQuestions(subject, unit, lessonIndex, quiz & 31) : []
  return {
    kind: 'lesson',
    // No next unit: a friend's challenge shouldn't unlock this student's path.
    quizParams: questionSet.length && checkOf(questionSet) === check
      ? { questionSet, topic: unit.topic, subject, lessonIndex, isChallenge: lessonIndex === unit.lessonCount }
      : null,
  }
}

/** A share message with the link, and how to use the code when there is one. */
export function shareMessage(text, code) {
  return code
    ? `${text}\n\nTry the same quiz: get Regentify for iPhone or iPad, open Exams and enter code ${code}.\n${APP_STORE_URL}`
    : `${text}\n\nGet Regentify for iPhone or iPad:\n${APP_STORE_URL}`
}
