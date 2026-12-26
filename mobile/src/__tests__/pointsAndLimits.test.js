import { milestoneGift } from '../utils/milestoneGifts'
import { getScaledScore } from '../utils/examScoring'
import { SUBJECTS } from '../content/subjects'
import { getSubjectData } from '../utils/subjectData'

describe('streak gifts', () => {
  test.each([[3, 50], [7, 150], [14, 400], [30, 1000]])('day %i pays %i RP, as promised', (days, rp) => {
    const gift = milestoneGift(days, false)
    expect(gift.rp).toBe(rp)
    expect(gift.label).toBe(`${rp} ⭐ RP!`)
    expect(gift.items).toEqual({})
  })

  test('pet items come back with pets', () => {
    expect(milestoneGift(7, true)).toEqual({ rp: 150, items: { apple: 1 }, label: '150 ⭐ RP + 🍎 Apple!' })
  })
})

describe('estimated score', () => {
  test('a weak exam is not shown as close to passing', () => {
    expect(getScaledScore(3, 24)).toBe(15)
    expect(getScaledScore(0, 24)).toBe(0)
    expect(getScaledScore(0, 0)).toBe(0)
  })

  test('never drops as more answers are right, and is unchanged from 55 up', () => {
    const scores = Array.from({ length: 101 }, (_, i) => getScaledScore(i, 100))
    expect(scores).toEqual([...scores].sort((a, b) => a - b))
    expect([43, 44, 55, 92].map((i) => scores[i])).toEqual([50, 55, 65, 100])
  })
})

test('no unit challenge is longer than a lesson', () => {
  const long = Object.values(SUBJECTS).flatMap((id) => {
    const { UNITS, getLessonQuestions } = getSubjectData(id)
    return UNITS
      .map((u) => [id, u.topic, getLessonQuestions(u.topic, u.lessonCount, u.lessonCount).length])
      .filter(([, , n]) => n > 20 || n === 0)
  })
  expect(long).toEqual([])
})
