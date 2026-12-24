import { TOPICS } from './questions'

/**
 * "Learn it first" lessons: a short teaching screen shown before the questions.
 *
 * Keyed by unit topic, one entry per lesson index:
 *   idea       the concept, in about two sentences
 *   note       optional extra rule the practice questions depend on
 *   example    one worked problem; each step pairs the maths with its reason
 *   tryIt      one guided question; `feedback` has one line per choice
 *   practice   opening words of the exam questions this lesson teaches
 *   written    opening words of the open-ended question that closes the lesson
 *
 * Examples are original, not taken from an exam. A unit with no entry here
 * keeps opening straight into questions.
 */
export const LEARN = {
  [TOPICS.LINEAR_SOLVING]: [
    {
      title: 'Solve an equation',
      idea: 'An equation says two sides are equal, so whatever you do to one side, you must do to the other. To find x, undo what was done to it, one step at a time.',
      note: 'The exam also asks for the reason behind a step. Adding the same amount to both sides is the addition property of equality. Dividing both sides by the same number is the division property of equality.',
      example: {
        problem: 'Solve 5(x + 1) − 8 = 2x + 9',
        steps: [
          { math: '5x + 5 − 8 = 2x + 9', why: 'Multiply 5 by both terms in the parentheses.' },
          { math: '5x − 3 = 2x + 9', why: 'Combine 5 − 8.' },
          { math: '3x − 3 = 9', why: 'Subtract 2x from both sides, so x is on one side only.' },
          { math: '3x = 12', why: 'Add 3 to both sides.' },
          { math: 'x = 4', why: 'Divide both sides by 3.' },
        ],
        check: 'Check: 5(4 + 1) − 8 = 17 and 2(4) + 9 = 17.',
      },
      tryIt: {
        question: 'Solve 4(x − 1) = 2x + 6',
        choices: ['x = 1', 'x = 3.5', 'x = 5', 'x = 10'],
        correct: 2,
        feedback: [
          'Look at the −4. To undo it, add 4 to both sides: 2x = 6 + 4.',
          'The 4 multiplies both terms in the parentheses: 4(x − 1) = 4x − 4.',
          'Yes. 4x − 4 = 2x + 6, then 2x = 10, so x = 5.',
          'You are one step away. 2x = 10, so divide both sides by 2.',
        ],
      },
      practice: [
        'What is the value of x in the equation (5(2x − 4))/3',
        'What is the value of x in the equation 0.5x − 4',
        'The solution to the equation ⅔(3x − 21)',
        'Which of the equations below have the same solution?',
        'When solving p² + 5 = 8p + 7',
        'When solving the equation 4x² − 16 = 0',
        'Hana was asked to solve a quadratic equation',
        'In the process of solving the equation 10x² − 12x',
      ],
      written: 'Solve for x: 2(x − 3) + 5 = 3x − 4',
    },
    {
      title: 'Solve an inequality',
      idea: 'Solve an inequality the same way you solve an equation. There is one difference: when you multiply or divide both sides by a negative number, flip the sign.',
      note: 'In word problems, “at least” means ≥, “at most” and “no more than” mean ≤, and “greater than” means >.',
      example: {
        problem: 'Solve 7 − 2x ≤ 15',
        steps: [
          { math: '−2x ≤ 8', why: 'Subtract 7 from both sides. The sign stays the same.' },
          { math: 'x ≥ −4', why: 'Divide both sides by −2. That is a negative number, so ≤ flips to ≥.' },
        ],
        check: 'Check with a number that fits, such as x = 0: 7 − 2(0) = 7, and 7 ≤ 15.',
      },
      tryIt: {
        question: 'Solve 4 − 3x > 19',
        choices: ['x > −5', 'x < −5', 'x > 5', 'x < 5'],
        correct: 1,
        feedback: [
          'The number is right. You divided by −3, so the sign has to flip.',
          'Yes. −3x > 15, then dividing by −3 flips the sign: x < −5.',
          'Check the last step: 15 ÷ (−3) is −5, and dividing by a negative flips the sign.',
          'The sign is right. Check the number: 15 ÷ (−3) is −5.',
        ],
      },
      practice: [
        'What is the solution to the inequality 2m − 4',
        'What is the solution to the inequality (1/3)x + 4',
        'David wanted to go on an amusement park ride',
        'Ashley only has 7 quarters',
        'A tour bus can seat, at most, 48 passengers',
      ],
      written: 'A store sells grapes for $1.99 per pound',
    },
    {
      title: 'Rearrange a formula',
      idea: 'Solving a formula for one letter works just like solving for x: undo what was done to that letter. Treat every other letter as if it were a number.',
      note: 'If the letter you want is on both sides, first move every term that has it to the same side.',
      example: {
        problem: 'Solve P = 2L + 2W for W',
        steps: [
          { math: 'P − 2L = 2W', why: 'Subtract 2L from both sides, so the term with W is alone.' },
          { math: '(P − 2L) / 2 = W', why: 'Divide the whole left side by 2, not just one term.' },
        ],
        check: 'Check with L = 3 and W = 4: P = 14, and (14 − 6) / 2 = 4.',
      },
      tryIt: {
        question: 'Solve V = ⅓Bh for h',
        choices: ['h = V / (3B)', 'h = 3V / B', 'h = 3V − B', 'h = 3VB'],
        correct: 1,
        feedback: [
          'To undo ⅓, multiply both sides by 3. That gives 3V = Bh.',
          'Yes. Multiply both sides by 3 to get 3V = Bh, then divide both sides by B.',
          'B is multiplied by h, so undo it by dividing, not subtracting.',
          'You undid ⅓ correctly. B is multiplied by h, so divide by B.',
        ],
      },
      practice: [
        'The formula to calculate kinetic energy is K = ½mv²',
        'The formula for the area of a trapezoid is A = ½(b₁ + b₂)h',
        'The volume of a trapezoidal prism can be found',
        'When the equation 6 − ax = ax − 2 is solved',
        'When 3a + 7b = 2a − 8b is solved',
      ],
      written: 'The formula a = (v_f − v_i)/t is used to calculate acceleration',
    },
  ],
}

/** The teaching screen for a lesson, or null when the lesson has none. */
export function getLearnLesson(topic, lessonIndex) {
  return LEARN[topic]?.[lessonIndex] ?? null
}

/** The exam questions a teaching screen prepares the student for. */
export function pickPractice(lesson, questions, written) {
  const find = (list, opening) => list.find((q) => q.text.startsWith(opening))
  return {
    questions: lesson.practice.map((p) => find(questions, p)).filter(Boolean),
    written: lesson.written ? find(written, lesson.written) ?? null : null,
  }
}
