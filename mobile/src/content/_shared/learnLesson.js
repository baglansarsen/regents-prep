import { orderByDifficulty } from './difficulty'

/**
 * The questions a taught lesson asks: only the ones its "Learn it first" screen
 * covered, easiest first, then its open-ended question. The unit's other
 * questions stay in the unit challenge and practice modes.
 *
 * Questions carry no id, so a lesson names them by their opening words.
 */
export function learnLessonQuestions(lesson, questions, written) {
  const find = (list, opening) => list.find((q) => q.text.startsWith(opening))
  const picked = orderByDifficulty(lesson.practice.map((p) => find(questions, p)).filter(Boolean))
  const last = lesson.written ? find(written, lesson.written) : null
  return last ? [...picked, last] : picked
}
