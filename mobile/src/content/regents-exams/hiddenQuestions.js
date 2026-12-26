/**
 * Exam-bank questions that are switched off, and exams left out of the picker.
 *
 * December 2026: every exam file was compared with the official NYSED paper and
 * scoring key for the same date. Anything listed here either is not on that
 * paper, could not be matched to it, or is missing text or a picture a student needs in
 * order to answer. The question data stays in the exam files, so a question comes back
 * by checking it against the paper and deleting its number here.
 *
 * Keyed by the `id` inside the exam file (not the picker id, which differs for
 * some Living Environment and Earth Science exams).
 */

// 'all', or question numbers and ranges such as '3,7-9'.
export const HIDDEN_QUESTIONS = {
  // algebra-1
  'a1-aug-2019': '2-5,11-12,16,25,27,32-33',
  'a1-aug-2022': '1,5-6,8,11,15-16,30-32,34,36',
  'a1-aug-2023': '10,25-37',
  'a1-aug-2024': '5,9,19,23,25-37',
  'a1-aug-2025': '3,8,23,25-26,36-37',
  'a1-jan-2020': '7,12,18,20,29,31',
  'a1-jan-2023': '1,3-4,7,10,14,20,26-37',
  'a1-jan-2024': '6,10-11,16,18,21,25-28,33-37',
  'a1-jan-2025': '2,11,25,36-37',
  'a1-jan-2026': '1,5,14,25-37',
  'a1-jun-2019': '2,4,14,21,34',
  'a1-jun-2021': '2-3,6,8,11-12,14,20,30,32,35,37',
  'a1-jun-2022': 'all',
  'a1-jun-2023': '1-9,11,23-24',
  'a1-jun-2024': '6,15,25-37',
  'a1-jun-2025': '1-10,18,23,25-32',
  // algebra-2
  'a2-aug-2019': '7,14-15,27,34',
  'a2-aug-2022': '1-4,6-9,13,25-35,37',
  'a2-aug-2023': '4-9,25-35,37',
  'a2-aug-2024': '1-11,13,15,19,25-37',
  'a2-aug-2025': '1-9,13-14,20,25-37',
  'a2-jan-2020': '3,5,7,17-18,21,23,27-28,34-35',
  'a2-jan-2023': '4-5,9,26,33,35',
  'a2-jan-2024': '1-10',
  'a2-jan-2025': '1-9,13,25-37',
  'a2-jan-2026': '1-9,14,18,21-22,25-36',
  'a2-jun-2019': '2,9,20,26,30,35,37',
  'a2-jun-2022': '3-4,6-7,10,13-15,17,21,28,31',
  'a2-jun-2023': '4-6,8-9,15,20-22,36',
  'a2-jun-2024': '1-10,13,17,19,21,25-35,37',
  'a2-jun-2025': '1-7,9,11,15,21,25-31,33',
  'a2-jun-2026': '6',
  // chemistry
  'chem-aug-2016': '26-53,55-60',
  'chem-aug-2017': '25-50',
  'chem-aug-2018': '26-54',
  'chem-aug-2019': '26-42,44-50',
  'chem-aug-2022': '26-50',
  'chem-aug-2023': '16-17,25-40,42-50',
  'chem-aug-2024': '25-50',
  'chem-aug-2025': '1-2,4-9,25-54',
  'chem-jan-2017': '26-27,29-50',
  'chem-jan-2018': '27-32,34-40',
  'chem-jan-2020': '26-30,33-55',
  'chem-jan-2023': '26-32,34-45',
  'chem-jan-2024': '25-55',
  'chem-jan-2025': '25,27-44',
  'chem-jan-2026': '26-30,32-34,36-50',
  'chem-jun-2016': '25-50',
  'chem-jun-2017': '26-50',
  'chem-jun-2018': '22,25-50',
  'chem-jun-2019': '25-50',
  'chem-jun-2022': '25-40,42-46',
  'chem-jun-2023': '25-50',
  'chem-jun-2024': '25-50',
  'chem-jun-2025': '1-9,25-32,34-50',
  // earth-science
  'ea-aug-2018': '24,26-50',
  'es-august-2021': 'all',
  'es-august-2022': '3,10',
  'es-august-2024': '6',
  'ea-aug-2025': '6,11-12,23,25-50',
  'ea-jan-2020': '26-50',
  'ea-jan-2023': '26-50',
  'ea-jan-2024': '12,20,25-50',
  'ea-jan-2025': '13,25-50',
  'ea-jan-2026': '9,26-50',
  'ea-jun-2018': '13,21,25-50',
  'es-june-2019': '3,22',
  'es-june-2021': 'all',
  'es-june-2022': '17',
  'es-june-2023': '15',
  'es-june-2025': '37',
  'es-june-2026': '14-15,21,32-33,43,47',
  // english
  'eng-aug-2018': '30',
  'eng-jun-2018': '50',
  // geometry
  'geo-aug-2019': '23,27-29,33',
  'geo-aug-2022': '12,25',
  'geo-aug-2023': '1-10,25-36',
  'geo-aug-2024': '1-9,19,23,25-35',
  'geo-aug-2025': '7-9',
  'geo-jan-2020': '5,14-17,22',
  'geo-jan-2023': '26,28,33',
  'geo-jan-2024': '1,3-9,25-35',
  'geo-jan-2025': '1-2,4-9,21-22',
  'geo-jan-2026': '1-9,34',
  'geo-jun-2019': '29',
  'geo-jun-2022': '1,11',
  'geo-jun-2023': '1-9,25,35',
  'geo-jun-2024': '1-3,5-9,12-13,18,26,32',
  'geo-jun-2025': '9,11,28',
  // global-history
  'gh-aug-2019': '29-30',
  'gh-aug-2022': '29-30',
  'gh-aug-2023': '5,26,30,32',
  'gh-aug-2024': '29',
  'gh-aug-2025': '18,29-30,32-33',
  'gh-jan-2020': '29,32',
  'gh-jan-2023': '23,29,32',
  'gh-jan-2024': '3,30,32',
  'gh-jan-2025': '29-30,32-33',
  'gh-jan-2026': '2,30,33',
  'gh-jun-2019': '29-30',
  'gh-jun-2022': '26',
  'gh-jun-2023': '29,32',
  'gh-jun-2024': '29-30',
  'gh-jun-2025': '29-30',
  // life-science
  'ls-jun-2025': '24',
  // living-environment
  'le-aug-2016': '25-50',
  'li-aug-2017': '26-50',
  'li-aug-2018': '25-43',
  'le-august-2019': 'all',
  'le-august-2021': 'all',
  'le-august-2022': 'all',
  'le-august-2023': 'all',
  'li-aug-2025': '25-43',
  'li-jan-2016': '25-43',
  'li-jan-2017': '25-43',
  'li-jan-2018': '25-43',
  'li-jan-2020': '25-43',
  'li-jan-2023': '25-43',
  'li-jan-2024': '25-43',
  'li-jan-2025': '25-43',
  'li-jan-2026': '25-43',
  'li-jun-2016': '25-43',
  'li-jun-2017': '5,25-43',
  'li-jun-2018': '10,25-43',
  'le-june-2019': 'all',
  'le-june-2021': 'all',
  'le-june-2022': 'all',
  'le-june-2024': '44-48',
  'le-june-2025': '44-48',
  // physics
  'phys-jun-2016': '9,34',
  'phys-jun-2017': '72',
  'phys-jun-2018': '48,55,59,61,63,65,67,70,72,74-75,77,84',
  'phys-jun-2019': '19,43,50',
  'phys-jun-2022': '28,49',
  'phys-jun-2023': '1-3,10,12,34,47,54,57,67,70,72,74,78,83',
  'phys-jun-2025': '1,44-45',
  'phys-jun-2026': '7,38',
  // us-history
  'ush-aug-2025': '23',
  'ush-jan-2025': '14',
  'ush-jun-2024': '7,22',
  'ush-jun-2025': '11,14,18',
}

// Too much of these exams is hidden for them to stand as a full past exam. Their
// verified questions still appear in lessons and practice.
export const UNLISTED_EXAMS = new Set([
  // algebra-1
  'a1-aug-2019',
  'a1-aug-2022',
  'a1-aug-2023',
  'a1-aug-2024',
  'a1-jan-2023',
  'a1-jan-2024',
  'a1-jan-2026',
  'a1-jun-2021',
  'a1-jun-2022',
  'a1-jun-2023',
  'a1-jun-2024',
  'a1-jun-2025',
  // algebra-2
  'a2-aug-2022',
  'a2-aug-2023',
  'a2-aug-2024',
  'a2-aug-2025',
  'a2-jan-2020',
  'a2-jan-2024',
  'a2-jan-2025',
  'a2-jan-2026',
  'a2-jun-2022',
  'a2-jun-2023',
  'a2-jun-2024',
  'a2-jun-2025',
  // chemistry
  'chem-aug-2016',
  'chem-aug-2017',
  'chem-aug-2018',
  'chem-aug-2019',
  'chem-aug-2022',
  'chem-aug-2023',
  'chem-aug-2024',
  'chem-aug-2025',
  'chem-jan-2017',
  'chem-jan-2018',
  'chem-jan-2020',
  'chem-jan-2023',
  'chem-jan-2024',
  'chem-jan-2025',
  'chem-jan-2026',
  'chem-jun-2016',
  'chem-jun-2017',
  'chem-jun-2018',
  'chem-jun-2019',
  'chem-jun-2022',
  'chem-jun-2023',
  'chem-jun-2024',
  'chem-jun-2025',
  // earth-science
  'ea-aug-2018',
  'es-august-2021',
  'ea-aug-2025',
  'ea-jan-2020',
  'ea-jan-2023',
  'ea-jan-2024',
  'ea-jan-2025',
  'ea-jan-2026',
  'ea-jun-2018',
  'es-june-2021',
  // geometry
  'geo-aug-2019',
  'geo-aug-2023',
  'geo-aug-2024',
  'geo-jan-2020',
  'geo-jan-2024',
  'geo-jan-2025',
  'geo-jan-2026',
  'geo-jun-2023',
  'geo-jun-2024',
  // living-environment
  'le-aug-2016',
  'li-aug-2017',
  'li-aug-2018',
  'le-august-2019',
  'le-august-2021',
  'le-august-2022',
  'le-august-2023',
  'li-aug-2025',
  'li-jan-2016',
  'li-jan-2017',
  'li-jan-2018',
  'li-jan-2020',
  'li-jan-2023',
  'li-jan-2024',
  'li-jan-2025',
  'li-jan-2026',
  'li-jun-2016',
  'li-jun-2017',
  'li-jun-2018',
  'le-june-2019',
  'le-june-2021',
  'le-june-2022',
  'le-june-2024',
  'le-june-2025',
  // physics
  'phys-jun-2018',
  'phys-jun-2023',
])

function parseNumbers(spec) {
  const numbers = new Set()
  for (const part of spec.split(',')) {
    const [from, to = from] = part.split('-').map(Number)
    for (let n = from; n <= to; n++) numbers.add(n)
  }
  return numbers
}

/** The exam's questions, minus the hidden ones. */
export function visibleQuestions(exam) {
  const questions = exam?.questions ?? []
  const spec = HIDDEN_QUESTIONS[exam?.id]
  if (!spec) return questions
  if (spec === 'all') return []
  const hidden = parseNumbers(spec)
  return questions.filter((q) => !hidden.has(q.number))
}

/** Whether the exam is offered as a full past exam in the picker. */
export function isExamListed(exam) {
  return !UNLISTED_EXAMS.has(exam?.id) && visibleQuestions(exam).length > 0
}
