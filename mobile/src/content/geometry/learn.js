import { TOPICS } from './questions'

// "Learn it first" lessons. Entry format: see content/algebra-1/learn.js.
// Examples are original, not taken from an exam.

// Coordinate plane: 1 unit = 13, origin at (70, 148).
const gx = (x) => 70 + x * 13
const gy = (y) => 148 - y * 13
const AXES = [
  { from: [gx(-4), gy(0)], to: [gx(7), gy(0)], muted: true },
  { from: [gx(0), gy(-2)], to: [gx(0), gy(10.5)], muted: true },
]

// Regular polygon with n sides, centered at (cx, cy).
const polygon = (n, cx, cy, r) => {
  const at = (i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)]
  return Array.from({ length: n }, (_, i) => ({ from: at(i), to: at(i + 1) }))
}

// Lines AB and CD are parallel, with E on CD and triangle ABE between them.
const parallelLines = (a, b, e, marks, label) => ({
  label, width: 220, height: 140,
  lines: [
    { from: [10, 30], to: [210, 30] }, { from: [10, 113], to: [210, 113] },
    { from: [a, 30], to: [e, 113], accent: true }, { from: [b, 30], to: [e, 113], accent: true },
  ],
  points: [{ at: [a, 30] }, { at: [b, 30] }, { at: [e, 113] }],
  labels: [
    { at: [a - 4, 21], text: 'A' }, { at: [b - 4, 21], text: 'B' }, { at: [e - 4, 131], text: 'E' },
    { at: [12, 131], text: 'C' }, { at: [198, 131], text: 'D' }, ...marks,
  ],
})

// Coordinate plane for the rigid-motion example: 1 unit = 15, origin at (75, 115).
const px = (x) => 75 + x * 15
const py = (y) => 115 - y * 15

export const LEARN = {
  [TOPICS.LINES_ANGLES]: [
    {
      title: 'Find angles with parallel lines',
      idea: 'When a line crosses two parallel lines, the angles in matching corners are equal. The inside angles on opposite sides of the crossing line are equal too, and the inside angles on the same side add up to 180°.',
      note: 'Two triangle facts finish most problems. The three angles add up to 180°, and equal sides have equal angles across from them. A parallelogram has parallel sides, so the parallel-line rules work there too.',
      example: {
        problem: 'AB ∥ CD and E is on CD. EA = EB and m∠AEC = 50°. Find m∠AEB.',
        figure: parallelLines(40, 180, 110, [{ at: [68, 107], text: '50°' }, { at: [106, 88], text: '?' }],
          'Parallel lines AB and CD with E on CD. Triangle ABE has EA equal to EB. Angle AEC is 50 degrees.'),
        steps: [
          { math: 'm∠BAE = 50°', why: '∠AEC and ∠BAE are inside the parallel lines, on opposite sides of AE. They are alternate interior angles, so they are equal.' },
          { math: 'm∠ABE = 50°', why: 'EA = EB, so the angles across from those sides are equal.' },
          { math: 'm∠AEB = 80°', why: 'The angles of the triangle add up to 180°, and 180 − 50 − 50 = 80.' },
        ],
        check: 'Check along line CD: ∠BED is also 50°, and 50 + 80 + 50 = 180.',
      },
      tryIt: {
        question: 'AB ∥ CD and E is on CD. m∠AEC = 40° and m∠AEB = 75°. What is m∠ABE?',
        figure: parallelLines(26, 164, 125, [{ at: [72, 107], text: '40°' }, { at: [108, 84], text: '75°' }, { at: [137, 45], text: '?' }],
          'Parallel lines AB and CD with E on CD. Angle AEC is 40 degrees and angle AEB is 75 degrees. Angle ABE is unknown.'),
        choices: ['40°', '65°', '75°', '115°'],
        correct: 1,
        feedback: [
          'That is m∠BAE, which equals ∠AEC. Now use the three angles of the triangle.',
          'Yes. m∠BAE = 40°, and 180 − 40 − 75 = 65.',
          'Nothing says two sides are equal, so you can’t assume two equal angles. Find m∠BAE first.',
          'You added 40 and 75. Subtract that total from 180°.',
        ],
      },
      practice: [
        'In the diagram below of △ABC, CBF is drawn, AB bisects ∠FBD',
        'In parallelogram ABCD shown below, EB bisects ∠ABC',
        'In parallelogram PQRS, QP is extended to point T',
        'In the diagram below of △ACD, DB is a median to AC',
        'In the diagram below, FAD ∥ EHC',
        'As shown in the diagram below, JKL ∥ MNOP',
        'In the diagram below, ⃗ABCD ∥ ⃗EHK',
      ],
      written: 'In △ABC, AC is extended through C to D',
    },
    {
      title: 'Reflect, rotate and translate',
      idea: 'Reflections, rotations and translations are rigid motions: they move a figure without changing its lengths or angles. That is why the image is always congruent to the original.',
      note: 'Reflect over the x-axis: (x, y) → (x, −y)\nReflect over the y-axis: (x, y) → (−x, y)\nReflect over y = x: (x, y) → (y, x)\nRotate 90° counterclockwise about the origin: (x, y) → (−y, x)\nRotate 180° about the origin: (x, y) → (−x, −y)',
      example: {
        problem: 'Reflect P(2, 5) over the line y = 3. Then rotate the result 180° about the origin.',
        figure: {
          label: 'Points (2, 5), (2, 1) and (−2, −1) on a set of axes, with the horizontal line y = 3.',
          width: 200, height: 160,
          lines: [
            { from: [px(-4), py(0)], to: [px(7), py(0)], muted: true },
            { from: [px(0), py(-2.5)], to: [px(0), py(6.5)], muted: true },
            { from: [px(-4), py(3)], to: [px(5), py(3)] },
          ],
          points: [{ at: [px(2), py(5)] }, { at: [px(2), py(1)], accent: true }, { at: [px(-2), py(-1)], accent: true }],
          labels: [
            { at: [px(2) + 8, py(5) + 5], text: 'P(2, 5)' }, { at: [px(2) + 8, py(1) + 4], text: '(2, 1)', accent: true },
            { at: [px(-2) - 30, py(-1) + 18], text: '(−2, −1)', accent: true }, { at: [px(5) + 4, py(3) + 4], text: 'y = 3' },
          ],
        },
        steps: [
          { math: 'P is 2 units above y = 3', why: 'The line is horizontal, so only the y-coordinate will change.' },
          { math: '(2, 5) → (2, 1)', why: 'The image is the same distance on the other side: 2 units below the line.' },
          { math: '(2, 1) → (−2, −1)', why: 'A 180° rotation about the origin changes both signs.' },
        ],
        check: 'Check the reflection: 5 and 1 are both 2 away from 3.',
      },
      tryIt: {
        question: 'What is the image of (6, 1) after a reflection over the line x = 2?',
        choices: ['(6, 3)', '(−6, 1)', '(2, 1)', '(−2, 1)'],
        correct: 3,
        feedback: [
          'That is a reflection over y = 2. The line x = 2 is vertical, so the x-coordinate changes.',
          'That is a reflection over the y-axis. Measure the distance to x = 2 instead.',
          'That point is on the line. Go the same distance, 4 units, past it.',
          'Yes. (6, 1) is 4 units to the right of x = 2, so its image is 4 units to the left, at x = −2.',
        ],
      },
      practice: [
        'What is the image of (4, 3) after a reflection over the line y = 1',
        'Trapezoid ABCD is graphed on the set of axes below. Which transformation would map point A',
        'In the diagram below, △ABC is reflected over line ℓ',
        'Which transformation does not always preserve distance',
        'Which transformation would result in the area of a rectangle\'s image being different',
        'Triangle ACE is mapped onto triangle AXE after a reflection',
        'On the set of axes below, quadrilateral BDGF is rotated 90° clockwise',
        'On the set of axes below, △EQA and △SUL are graphed',
      ],
      written: 'In the diagram below, parallelogram EFGH is mapped onto parallelogram IJKH',
    },
    {
      title: 'Carry a shape onto itself',
      idea: 'A move carries a shape onto itself when the shape lands exactly where it started. A regular polygon with n sides does this when you rotate it 360° ÷ n about its center, or any multiple of that angle.',
      note: 'A reflection works only when the line cuts the shape into two matching halves. Every parallelogram, including a rectangle or a rhombus, lands on itself after a 180° rotation about its center.',
      example: {
        problem: 'Does a 160° rotation about its center carry a regular 9-sided polygon onto itself?',
        figure: {
          label: 'A regular 9-sided polygon with its center marked. Lines from the center to two neighboring corners make a 40 degree angle.',
          width: 160, height: 150,
          lines: [
            ...polygon(9, 80, 75, 62),
            { from: [80, 75], to: [80, 13], accent: true },
            { from: [80, 75], to: [80 + 62 * Math.sin((2 * Math.PI) / 9), 75 - 62 * Math.cos((2 * Math.PI) / 9)], accent: true },
          ],
          points: [{ at: [80, 75], accent: true }],
          labels: [{ at: [84, 38], text: '40°', accent: true }],
        },
        steps: [
          { math: '360° ÷ 9 = 40°', why: 'This is the smallest rotation that works.' },
          { math: '160° ÷ 40° = 4', why: 'See whether the angle is a multiple of 40°.' },
          { math: 'Yes, it does', why: '160° is exactly 4 turns of 40°.' },
        ],
        check: 'Compare with 100°: 100 ÷ 40 = 2.5, so a 100° rotation does not work.',
      },
      tryIt: {
        question: 'Which rotation about its center carries a regular 12-sided polygon onto itself?',
        choices: ['45°', '100°', '150°', '200°'],
        correct: 2,
        feedback: [
          'The smallest rotation is 360 ÷ 12 = 30°. 45 is not a multiple of 30.',
          'The smallest rotation is 360 ÷ 12 = 30°. 100 is not a multiple of 30.',
          'Yes. 360 ÷ 12 = 30, and 150 = 5 · 30.',
          'The smallest rotation is 360 ÷ 12 = 30°. 200 is not a multiple of 30.',
        ],
      },
      practice: [
        'A regular pentagon is rotated about its center',
        'Which regular polygon has a minimum rotation of 36°',
        'A regular octagon is rotated about its center',
        'Which regular polygon will carry onto itself after a 135° rotation',
        'Which regular polygon, when rotated about its center, carries onto itself after both',
        'Which polygon always has a minimum rotation of 180°',
        'Which transformation carries the parallelogram below onto itself',
        'A square is graphed on the set of axes below, with vertices at (−1,2)',
      ],
    },
  ],

  [TOPICS.SIMILARITY_RATIOS]: [
    {
      title: 'Dilate a figure or a line',
      idea: 'A dilation makes a figure larger or smaller from a center point, and the scale factor tells you by how much. Every length is multiplied by the scale factor, but angles and slopes stay the same.',
      note: 'When the center is the origin, multiply both coordinates of each point by the scale factor. If a line passes through the center, its image is the same line.',
      example: {
        problem: 'The line y = 2x + 1 is dilated by a scale factor of 3 centered at the origin. Find its image.',
        figure: {
          label: 'The lines y = 2x + 1 and y = 2x + 3 on one set of axes. They are parallel.',
          width: 170, height: 180,
          lines: [
            ...AXES,
            { from: [gx(-1.4), gy(-1.8)], to: [gx(4.4), gy(9.8)] },
            { from: [gx(-2.4), gy(-1.8)], to: [gx(3.4), gy(9.8)], accent: true },
          ],
          points: [{ at: [gx(0), gy(1)] }, { at: [gx(0), gy(3)], accent: true }],
          labels: [
            { at: [gx(0) + 6, gy(1) + 10], text: '(0, 1)' },
            { at: [gx(0) - 40, gy(3) - 2], text: '(0, 3)', accent: true },
          ],
        },
        steps: [
          { math: 'The slope stays 2', why: 'The image is parallel to the original line.' },
          { math: '(0, 1) becomes (0, 3)', why: 'The y-intercept is a point on the line, so multiply both coordinates by 3.' },
          { math: 'y = 2x + 3', why: 'Use the same slope with the new y-intercept.' },
        ],
        check: 'Check with another point: (1, 3) is on the first line. It moves to (3, 9), and 2(3) + 3 = 9.',
      },
      tryIt: {
        question: 'The line y = −3x + 4 is dilated by a scale factor of 2 centered at the origin. What is its image?',
        choices: ['y = −3x + 4', 'y = −6x + 8', 'y = −3x + 8', 'y = −6x + 4'],
        correct: 2,
        feedback: [
          'The line only stays the same if it passes through the center. This one doesn’t pass through (0, 0), so its y-intercept moves.',
          'The y-intercept is right. The slope doesn’t change in a dilation, so it stays −3.',
          'Yes. The slope stays −3, and the y-intercept is 4 · 2 = 8.',
          'It’s the other way around: the slope stays the same and the y-intercept is multiplied by 2.',
        ],
      },
      practice: [
        'After a dilation centered at the origin, the image of CD',
        'If △TAP is dilated by a scale factor of 0.5',
        'If the line represented by y = −(1/4)x − 2 is dilated',
        'The line represented by 2y = x + 8 is dilated',
        'Line t is represented by the equation y = 2x − 1',
        'The line 3x − 4y = 8 is transformed by a dilation',
        'A line is dilated by a scale factor of 1/3 centered at a point on the line',
        'A line whose equation is y = −2x + 3 is dilated',
      ],
      written: 'Triangle A\'B\'C\' is the image of triangle ABC after a dilation with a scale factor of 1/2',
    },
  ],

  [TOPICS.TRIANGLE_RELATIONSHIPS]: [
    {
      title: 'A line parallel to one side',
      idea: 'A line inside a triangle that is parallel to one side cuts off a smaller triangle similar to the whole one. Matching sides of similar triangles have equal ratios, so you can find a missing length with a proportion.',
      note: 'If the problem uses the parallel sides, compare the small triangle with the whole triangle. If it only uses pieces of the other two sides, you can compare piece to piece.',
      example: {
        problem: 'In △ABC, DE ∥ BC. AD = 4, DB = 2 and DE = 6. Find BC.',
        figure: {
          label: 'Triangle ABC with DE parallel to BC. AD is 4, DB is 2 and DE is 6. BC is unknown.',
          width: 220, height: 160,
          lines: [
            { from: [90, 20], to: [30, 140] }, { from: [90, 20], to: [190, 140] }, { from: [30, 140], to: [190, 140] },
            { from: [50, 100], to: [156.7, 100], accent: true },
          ],
          labels: [
            { at: [86, 13], text: 'A' }, { at: [34, 100], text: 'D' }, { at: [163, 100], text: 'E' },
            { at: [14, 146], text: 'B' }, { at: [196, 146], text: 'C' },
            { at: [56, 60], text: '4' }, { at: [27, 122], text: '2' },
            { at: [99, 94], text: '6', accent: true }, { at: [106, 155], text: '?' },
          ],
        },
        steps: [
          { math: 'AB = 4 + 2 = 6', why: 'BC belongs to the whole triangle, so use the whole side AB, not just DB.' },
          { math: 'AD / AB = DE / BC', why: 'Write small over whole on both sides.' },
          { math: '4 / 6 = 6 / BC', why: 'Put in the lengths you know.' },
          { math: '4 · BC = 36', why: 'Cross-multiply.' },
          { math: 'BC = 9', why: 'Divide both sides by 4.' },
        ],
        check: 'Check: 4 / 6 and 6 / 9 both equal 2 / 3.',
      },
      tryIt: {
        question: 'In △PQR, ST ∥ QR. PS = 6, SQ = 3 and PT = 8. What is TR?',
        figure: {
          label: 'Triangle PQR with ST parallel to QR. PS is 6, SQ is 3 and PT is 8. TR is unknown.',
          width: 220, height: 160,
          lines: [
            { from: [90, 20], to: [30, 140] }, { from: [90, 20], to: [190, 140] }, { from: [30, 140], to: [190, 140] },
            { from: [50, 100], to: [156.7, 100], accent: true },
          ],
          labels: [
            { at: [86, 13], text: 'P' }, { at: [34, 100], text: 'S' }, { at: [163, 100], text: 'T' },
            { at: [14, 146], text: 'Q' }, { at: [196, 146], text: 'R' },
            { at: [56, 60], text: '6' }, { at: [27, 122], text: '3' },
            { at: [131, 60], text: '8' }, { at: [181, 122], text: '?' },
          ],
        },
        choices: ['4', '5', '12', '16'],
        correct: 0,
        feedback: [
          'Yes. PS / SQ = PT / TR, so 6 / 3 = 8 / TR and TR = 4.',
          'The sides have equal ratios, not equal differences. Set up 6 / 3 = 8 / TR.',
          'That is PR, the whole side. The question asks only for the piece TR.',
          'One ratio is upside down. Match the pieces in the same order: PS / SQ = PT / TR.',
        ],
      },
      practice: [
        'In triangle ABC, D is a point on AB and E is a point on AC such that DE ∥ BC',
        'In △ABC, points D and E are on AB and CB respectively',
        'In △ABC, D is a point on AB and E is a point on AC, such that DE ∥ BC',
        'In △KMP, CE is drawn parallel to MP',
        'In the diagram below of △RST, L is a point on RS',
        'In the diagram below of △ABC, D is a point on BA, E is a point on BC',
        'In the diagram below of △CER, LA || CR',
        'In △ABC, DE is drawn such that D and E are on AB and AC',
      ],
      written: 'In the diagram, AE = 15, EB = 27, AF = 20, and FC = 36',
    },
  ],
}

/** The teaching screen for a lesson, or null when the lesson has none. */
export function getLearnLesson(topic, lessonIndex) {
  return LEARN[topic]?.[lessonIndex] ?? null
}
