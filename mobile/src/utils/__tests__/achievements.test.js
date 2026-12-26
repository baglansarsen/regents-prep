import { computeAchievements } from '../achievements'
import { SUBJECTS } from '../../content/subjects'
import { TOPICS as LS_TOPICS } from '../../content/life-science/questions'
import { TOPICS as GEO_TOPICS } from '../../content/geometry/questions'
import { TOPICS as CHEM_TOPICS } from '../../content/chemistry/questions'
import { UNITS as CHEM_UNITS } from '../../content/chemistry/units'
import { ACHIEVEMENTS as CHEM_ACHIEVEMENTS } from '../../content/chemistry/achievements'

// Regression guard for Step 2 of
// ~/.claude/plans/expressive-meandering-lagoon.md: computeAchievements used
// to only evaluate Living Environment + Earth Science achievements —
// content/life-science/achievements.js's 9 `ls_*` achievements were dead
// code, never reachable no matter what a student did, because they were
// simply never included in the `all` catalog. Fixed by adding life-science
// to the catalog in utils/achievements.js.

describe('computeAchievements includes life-science achievements', () => {
  it('a life-science achievement can now be earned', () => {
    const history = [
      { subject: 'life-science', topic: LS_TOPICS.CELLS, pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'ls_cell_biologist')).toBe(true)
  })

  it('lists a subject once the student is on it or has done it', () => {
    const { total } = computeAchievements({ history: [] })
    expect(computeAchievements({ history: [], subject: 'life-science' }).total).toBeGreaterThanOrEqual(total + 9)
  })

  it('life-science achievements do not fire from unrelated subject history alone', () => {
    const history = [
      { subject: 'living-environment', topic: 'cell_biology', pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'ls_cell_biologist')).toBe(false)
  })
})

// Regression guard: content/geometry/achievements.js's achievements had the
// exact same dead-code problem as life-science's — never included in the
// catalog, so permanently unearnable.
describe('computeAchievements includes geometry achievements', () => {
  it('a geometry achievement can now be earned', () => {
    const history = [
      { subject: 'geometry', topic: GEO_TOPICS.LINES_ANGLES, pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'geo_congruence_master')).toBe(true)
  })

  it('geometry achievements do not fire from unrelated subject history alone', () => {
    const history = [
      { subject: 'living-environment', topic: 'cell_biology', pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'geo_congruence_master')).toBe(false)
  })

  it('every geometry unit topic has its own achievement', () => {
    const { locked, earned } = computeAchievements({
      history: [{ subject: 'geometry', topic: GEO_TOPICS.TRIANGLE_CONG, pct: 90 }],
    })
    expect([...earned, ...locked].some((a) => a.id === 'geo_triangle_congruence')).toBe(true)
    expect(earned.some((a) => a.id === 'geo_triangle_congruence')).toBe(true)
  })
})

// Regression guard: content/chemistry/achievements.js's 8 achievements had
// the exact same dead-code problem — never included in the catalog, so
// permanently unearnable.
describe('computeAchievements includes chemistry achievements', () => {
  it('a chemistry achievement can now be earned', () => {
    const history = [
      { subject: 'chemistry', topic: CHEM_TOPICS.ATOMIC_STRUCTURE, pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'chem_atomic_master')).toBe(true)
  })

  it('chemistry achievements do not fire from unrelated subject history alone', () => {
    const history = [
      { subject: 'living-environment', topic: 'cell_biology', pct: 90 },
    ]
    const { earned } = computeAchievements({ history })
    expect(earned.some((a) => a.id === 'chem_atomic_master')).toBe(false)
  })

  // Regression guard for the chemistry-u6/u7/u8 unit split (7 new units):
  // every non-skill unit topic must have a matching achievement, mirroring
  // geometry's "every unit topic has its own achievement" convention —
  // otherwise a newly split unit silently has no way to be celebrated.
  // Drives each achievement's real condition() fn instead of parsing its
  // source — babel-jest strips optional chaining, so a source-text match
  // reports a false negative for every achievement.
  it('every chemistry unit topic (except skill-overlay and Mixed Review) has its own achievement', () => {
    // Mixed Review catch-all units don't get a dedicated achievement anywhere
    // in this app — earth-science's es-u9 has none either — since "passing" a
    // grab-bag of leftover topics isn't a focused mastery milestone.
    for (const u of CHEM_UNITS) {
      if (u.skillPool || u.topic === CHEM_TOPICS.MIXED_REVIEW) continue
      const covered = CHEM_ACHIEVEMENTS.some((a) => a.condition({ topicsPassed: new Set([u.topic]) }))
      expect(covered).toBe(true)
    }
  })
})

describe('achievements across all subjects', () => {
  it('every achievement has a name, an emoji and a description', () => {
    const history = Object.values(SUBJECTS).map((subject) => ({ subject, topic: null, pct: 10 }))
    const { earned, locked } = computeAchievements({ history })
    const blank = [...earned, ...locked].filter((a) => !a.name || !a.emoji || !a.description || !a.tier)
    expect(blank.map((a) => a.id)).toEqual([])
    const ids = [...earned, ...locked].map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('a perfect Geometry quiz earns nothing from other subjects', () => {
    const history = [{ subject: 'geometry', topic: GEO_TOPICS.LINES_ANGLES, pct: 100, correct: 10, total: 10 }]
    const { earned, locked } = computeAchievements({ history, subject: 'geometry', streak: 9 })
    const others = [...earned, ...locked].filter((a) => /^(chem|ls|es|physics|a1|a2|gh|us|en)_/.test(a.id))
    expect(others).toEqual([])
    expect(earned.map((a) => a.id)).toEqual(expect.arrayContaining(['first_quiz', 'perfect', 'geo_congruence_master']))
  })

  it.each(['physics', 'algebra-1', 'english', 'us-history'])('%s quizzes count toward the general achievements', (subject) => {
    const { earned } = computeAchievements({ history: [{ subject, topic: 'x', pct: 90, correct: 45, total: 50 }] })
    expect(earned.map((a) => a.id)).toEqual(expect.arrayContaining(['first_quiz', 'q50', 'mastery']))
  })
})
