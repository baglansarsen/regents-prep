import { getSubjectData } from './subjectData'

/**
 * What Reggie says when a student taps him. He is there to help, so every line
 * either says what to do next or passes on one of the unit's authored tips.
 */

export const DIZZY_LINE = 'Whoa. Too many taps, now I’m dizzy.'

const tipsFor = (subject, topic, category) => {
  const { UNITS = [], strategies } = getSubjectData(subject)
  const unit = UNITS.find((u) => u.topic === topic)
  return (unit && strategies?.[unit.id]?.[category]) || []
}

/** Home, next to the current lesson. Lines in the order successive taps show them. */
export function homeLines({ subject, unit, lessonIndex, streak = 0, studiedToday = false }) {
  const isChallenge = lessonIndex === unit.lessonCount
  const taught = !isChallenge && !!getSubjectData(subject).getLearnLesson?.(unit.topic, lessonIndex)
  const next = isChallenge
    ? `The ${unit.title} challenge is next. It mixes everything from this unit.`
    : taught
      ? `Lesson ${lessonIndex + 1} is next. I’ll show you how it works before any questions.`
      : `Lesson ${lessonIndex + 1} of ${unit.title} is next.`
  const today = studiedToday
    ? `You’ve studied today, so your ${streak}-day streak is safe.`
    : streak > 0
      ? `One lesson today keeps your ${streak}-day streak going.`
      : 'One lesson today starts a new streak.'
  return [next, today, ...tipsFor(subject, unit.topic, 'mentalPrep')]
}

/**
 * In a lesson. One that opened with a "Learn it first" screen gets that lesson's
 * own rules again, since its questions practice exactly those. Other lessons
 * have only unit-wide tips, which may not fit the question on screen, so the
 * line says so. Empty when there is nothing to offer.
 */
export function quizTips(subject, topic, lessonIndex) {
  const learn = getSubjectData(subject).getLearnLesson?.(topic, lessonIndex)
  if (learn) return [learn.idea, learn.note].filter(Boolean)
  return tipsFor(subject, topic, 'answeringTechniques').map((tip) => `A tip for this unit: ${tip}`)
}
