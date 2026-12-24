import { SUBJECTS } from './subjects'

/**
 * The one idea each subject teaches during setup, before a student has an
 * account: something they can use on the exam, and a question to try it on.
 * Original examples, not taken from an exam. Same shape as a "Learn it first"
 * question: one feedback line per choice. \u00A0 keeps an expression on one line.
 */
export const FIRST_LESSONS = {
  [SUBJECTS.ALGEBRA_1]: {
    title: 'Let the choices do the work',
    idea: 'Stuck on a multiple-choice equation? Put each choice in for x. The one that makes both sides equal is the answer.',
    question: 'Which choice works in 3(x\u00A0−\u00A02)\u00A0=\u00A0x\u00A0+\u00A08?',
    choices: ['x = 3', 'x = 5', 'x = 7'],
    correct: 2,
    feedback: [
      'Put in 3: the left side is 3, but the right side is 11. Try the next one.',
      'Put in 5: the left side is 9, but the right side is 13. Closer.',
      'Yes. 3(7 − 2) = 15 and 7 + 8 = 15. No algebra needed.',
    ],
  },
  [SUBJECTS.GEOMETRY]: {
    title: 'The outside angle shortcut',
    idea: 'Extend one side of a triangle and you get an outside angle. It equals the two far inside angles added together.',
    figure: {
      label: 'A triangle with inside angles of 50 and 60 degrees. The bottom side is extended to the right, making an unknown outside angle at the third corner.',
      width: 230, height: 112,
      lines: [
        { from: [20, 95], to: [140, 95] }, { from: [20, 95], to: [89, 13] }, { from: [89, 13], to: [140, 95] },
        { from: [140, 95], to: [215, 95], accent: true },
      ],
      points: [{ at: [140, 95], accent: true }],
      labels: [{ at: [38, 88], text: '50°' }, { at: [78, 43], text: '60°' }, { at: [152, 86], text: '?', accent: true }],
    },
    question: 'How big is the outside angle?',
    choices: ['70°', '110°', '130°'],
    correct: 1,
    feedback: [
      'That is the inside angle at that corner. The outside angle is next to it.',
      'Yes. 50 + 60 = 110, and you never had to find the third angle.',
      'That is 180 − 50. Add the two far angles instead: 50 and 60.',
    ],
  },
  [SUBJECTS.ALGEBRA_2]: {
    title: 'Remainders without long division',
    idea: 'To find the remainder when p(x) is divided by x\u00A0−\u00A0a, skip the division. Just work out p(a).',
    question: 'What is the remainder when p(x)\u00A0= x³\u00A0−\u00A02x\u00A0+\u00A05 is divided by x\u00A0−\u00A02?',
    choices: ['9', '5', '1'],
    correct: 0,
    feedback: [
      'Yes. p(2) = 8 − 4 + 5 = 9. That took one line.',
      'That is p(0). Dividing by x − 2 means you put in 2.',
      'That is p(−2). Watch the sign: x − 2 means you put in 2.',
    ],
  },
  [SUBJECTS.LIFE_SCIENCE]: {
    title: 'Shape decides the job',
    idea: 'DNA tells a cell how to build a protein. The protein folds into a shape, and that shape decides what it can do.',
    question: 'A mutation changes the shape of the part of an enzyme that grips its target. What is most likely to happen?',
    choices: ['The enzyme turns back into DNA', 'The enzyme no longer works well', 'Nothing, because shape doesn’t matter'],
    correct: 1,
    feedback: [
      'Cells use DNA to make proteins. They don’t turn proteins back into DNA.',
      'Yes. If the shape no longer fits the target, the enzyme can’t do its job well.',
      'An enzyme has to fit its target, so its shape matters a lot.',
    ],
  },
  [SUBJECTS.EARTH_SCIENCE]: {
    title: 'Why winter isn’t about distance',
    idea: 'Earth’s axis is tilted. The half tilted toward the Sun gets more direct light and longer days, so it has summer.',
    question: 'Earth is closest to the Sun in early January. Why is it winter in New York then?',
    choices: ['New York is tilted away from the Sun', 'The Sun gives off less energy in January', 'Clouds block the Sun all winter'],
    correct: 0,
    feedback: [
      'Yes. The light is less direct and the days are short, even though the Sun is closer.',
      'The Sun shines about the same all year. Think about how its light reaches New York.',
      'Clouds come and go in every season. Think about Earth’s tilt.',
    ],
  },
  [SUBJECTS.CHEMISTRY]: {
    title: 'Read down, not across',
    idea: 'Elements in the same column of the periodic table react in similar ways, because they have the same number of outer electrons.',
    question: 'Sodium (Na) reacts strongly with water. Which element does too?',
    choices: ['Magnesium (Mg)', 'Chlorine (Cl)', 'Potassium (K)'],
    correct: 2,
    feedback: [
      'Magnesium is next to sodium in the same row. Look in the same column.',
      'Chlorine is in sodium’s row, far to the right. Look in the same column.',
      'Yes. Potassium is right below sodium. Both have one outer electron.',
    ],
  },
  [SUBJECTS.PHYSICS]: {
    title: 'Moving doesn’t need a push',
    idea: 'When the forces on an object balance, its motion doesn’t change. If it is still, it stays still. If it is moving, it keeps going at the same velocity.',
    question: 'A puck slides at 4 m/s on ice with no friction. Nobody is pushing it. What happens next?',
    choices: ['It slows down and stops', 'It keeps moving at 4 m/s', 'It speeds up'],
    correct: 1,
    feedback: [
      'Something would have to push against it to slow it down, and there is no friction.',
      'Yes. With no net force, its velocity stays the same.',
      'Speeding up takes a net force in the direction it moves. Nothing is pushing it.',
    ],
  },
  [SUBJECTS.ENGLISH]: {
    title: 'Give the other side one sentence',
    idea: 'In an argument essay, show that you know the other side’s view. Name it, then answer it.',
    question: 'Your claim is that school should start later. Which sentence deals with the other side?',
    choices: [
      'Teenagers need at least eight hours of sleep.',
      'School start times differ from town to town.',
      'Some say it would cut into sports, but practice could move too.',
    ],
    correct: 2,
    feedback: [
      'That supports your own claim. Look for what someone against it would say.',
      'That is a fact, but it doesn’t take a side.',
      'Yes. It names an objection, then answers it.',
    ],
  },
  [SUBJECTS.GLOBAL_HISTORY]: {
    title: 'Read the source line first',
    idea: 'Before you read a document, check who made it, when and for whom. That tells you its point of view.',
    question: 'Imagine a factory owner in 1833 telling Parliament that factory work is good for children. What should you ask first?',
    choices: ['What does he gain if they believe him?', 'Is his spelling correct?', 'How long is his speech?'],
    correct: 0,
    feedback: [
      'Yes. He profits from child workers, so his point of view shapes what he says.',
      'Spelling won’t tell you whether to trust him. Think about who he is.',
      'Length won’t tell you whether to trust him. Think about who he is.',
    ],
  },
  [SUBJECTS.US_HISTORY]: {
    title: 'Spot the check',
    idea: 'Each branch can check the others. Presidents veto bills, Congress can override a veto, and courts can strike down laws that break the Constitution.',
    question: 'In 1954, the Supreme Court ruled that states could not segregate public schools by race. Which check is this?',
    choices: ['A President vetoing a bill', 'A court striking down laws', 'Congress overriding a veto'],
    correct: 1,
    feedback: [
      'A President vetoes a bill before it becomes law. Who made this decision?',
      'Yes. In Brown v. Board of Education, the Court struck down laws that broke the Constitution.',
      'Congress overrides vetoes. Who made this decision?',
    ],
  },
}
