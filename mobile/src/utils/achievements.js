import { getSubjectData } from './subjectData'
import { SUBJECTS } from '../content/subjects'

const LE = SUBJECTS.LIVING_ENVIRONMENT

/** The numbers an achievement's condition can look at, from one set of quizzes. */
function statsOf(history) {
  const totalQuizzes   = history.length
  const perfectQuizzes = history.filter((h) => h.pct === 100).length
  return {
    totalQuizzes,
    totalCorrect:  history.reduce((a, h) => a + (h.correct ?? 0), 0),
    totalAnswered: history.reduce((a, h) => a + (h.total ?? 0), 0),
    avgPct:  totalQuizzes ? history.reduce((a, h) => a + (h.pct ?? 0), 0) / totalQuizzes : 0,
    bestPct: totalQuizzes ? Math.max(...history.map((h) => h.pct ?? 0)) : 0,
    perfectQuizzes,
    perfectScore: perfectQuizzes >= 1,
    noTimeouts:   totalQuizzes >= 1,
    topicsPassed: new Set(history.filter((h) => (h.pct ?? 0) >= 65).map((h) => h.topic)),
  }
}

// The subjects' files disagree on field names (title/icon or name/emoji), and
// the screens draw name and emoji: without this, most badges came out blank.
const display = (a) => ({ ...a, name: a.name ?? a.title, emoji: a.emoji ?? a.icon, tier: a.tier ?? 'silver' })

/**
 * computeAchievements — evaluate which achievements a student has earned.
 *
 * The Achievements screen and the Progress tab's preview row both use this.
 * Achievements are computed on the fly from quiz history (never persisted).
 *
 * The general ones (first quiz, streaks, RP) live in the Living Environment file
 * and count quizzes in every subject. All others count only their own subject,
 * and are listed only for the current subject and subjects the student has done.
 *
 * @param {object} args
 * @param {Array}  args.history     quiz history rows, all subjects
 * @param {string} args.subject     the subject the student is on now
 * @param {number} args.streak      current day streak
 * @param {number} args.rp          total RP
 * @param {object} args.examScores  useExamScores().scores  ({ [id]: {best,last} })
 * @param {number} args.diagCount   number of diagnostics taken
 * @returns {{ earned: Array, locked: Array, total: number }}
 */
export function computeAchievements({ history = [], subject, streak = 0, rp = 0, examScores = {}, diagCount = 0 }) {
  const exams  = Object.values(examScores ?? {})
  const shared = {
    streak, rp, xp: rp, diagCount,
    practiceTestCount: exams.length,
    practiceTestBest:  exams.length ? Math.max(...exams.map((s) => s.best ?? 0)) : 0,
  }

  const bySubject = {}
  for (const h of history) (bySubject[h.subject ?? LE] ??= []).push(h)
  const isListed = (id) => id === subject || !!bySubject[id]

  const general = { ...statsOf(history), ...shared, topicsPassed: statsOf(bySubject[LE] ?? []).topicsPassed }
  const passes  = (a, stats) => { try { return !!a.condition(stats) } catch { return false } }

  const all = Object.values(SUBJECTS).flatMap((id) => {
    const list  = getSubjectData(id).achievements ?? []
    if (id !== LE && !isListed(id)) return []
    const stats = id === LE ? general : { ...statsOf(bySubject[id] ?? []), ...shared }
    return list
      .filter((a) => id !== LE || isListed(LE) || !a.subjectOnly)
      .map((a) => ({ ...display(a), earned: passes(a, stats) }))
  })

  return { earned: all.filter((a) => a.earned), locked: all.filter((a) => !a.earned), total: all.length }
}
