import { getSubjectData } from './subjectData'

/**
 * Where a lesson opens: its "Learn it first" screen when it has one, otherwise
 * straight into the quiz. Returns [routeName, params] to spread into
 * navigation.navigate / navigation.replace.
 */
export function lessonRoute(quizParams) {
  const { subject, topic, lessonIndex, isChallenge } = quizParams
  const lesson = isChallenge ? null : getSubjectData(subject).getLearnLesson?.(topic, lessonIndex)
  return lesson ? ['Learn', { lesson, quizParams }] : ['Quiz', quizParams]
}
