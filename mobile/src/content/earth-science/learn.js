import { TOPICS } from './questions'

// "Learn it first" lessons. Entry format: see content/algebra-1/learn.js.
// Examples and practice questions are original (see authored/stars.js), written
// for the Earth and Space Sciences exam (HS-ESS1-1, HS-ESS1-2, HS-ESS1-3).

// Spectrum strip for the redshift example: 640 to 700 nm across 180 units.
const nm = (wavelength) => 20 + (wavelength - 640) * 3
const strip = (top) => [
  { from: [nm(640), top], to: [nm(700), top], muted: true },
  { from: [nm(640), top + 26], to: [nm(700), top + 26], muted: true },
  { from: [nm(640), top], to: [nm(640), top + 26], muted: true },
  { from: [nm(700), top], to: [nm(700), top + 26], muted: true },
]

export const LEARN = {
  [TOPICS.STARS_BIG_BANG]: [
    {
      title: 'How stars make energy',
      idea: 'A star shines because of nuclear fusion. In its core, hydrogen nuclei join to make helium, and a little of their mass turns into energy.',
      note: 'In a star like the Sun, only the core is hot and dense enough for fusion. The energy then moves outward: core → radiative zone → convective zone → photosphere (the visible surface) → space.\n\nSunspots are cooler, darker areas on the surface. Their number rises and falls about every 11 years, and the Sun gives off slightly more energy when there are more of them.',
      example: {
        problem: 'Four hydrogen nuclei have a total mass of 4.029 units. The helium nucleus they form has a mass of 4.002 units. What happened to the rest?',
        figure: {
          label: 'Four hydrogen nuclei join to form one helium nucleus and energy.',
          width: 230, height: 90,
          lines: [
            { from: [62, 42], to: [98, 42] }, { from: [98, 42], to: [91, 36] }, { from: [98, 42], to: [91, 48] },
          ],
          points: [
            { at: [20, 28] }, { at: [44, 28] }, { at: [20, 56] }, { at: [44, 56] },
            { at: [120, 38], accent: true }, { at: [127, 38], accent: true }, { at: [120, 45], accent: true }, { at: [127, 45], accent: true },
          ],
          labels: [
            { at: [4, 82], text: '4 hydrogen' }, { at: [103, 82], text: 'helium', accent: true },
            { at: [146, 47], text: '+' }, { at: [164, 47], text: 'energy', accent: true },
          ],
        },
        steps: [
          { math: '4 hydrogen → 1 helium', why: 'This is fusion: small nuclei join to make a larger one. In the Sun it takes several steps.' },
          { math: '4.029 − 4.002 = 0.027', why: 'The helium has slightly less mass than the hydrogen that made it.' },
          { math: 'The missing mass became energy', why: 'That energy travels out through the star and leaves its surface as light.' },
        ],
        check: 'Remember: fusion is not burning. Burning needs oxygen and cannot turn one element into another.',
      },
      tryIt: {
        question: 'Why does fusion in the Sun happen only in the core?',
        choices: [
          'Only the core contains hydrogen',
          'Only the core is hot and dense enough',
          'Only the core contains oxygen for burning',
          'Only the core gives off light',
        ],
        correct: 1,
        feedback: [
          'Hydrogen is found all through the Sun. Think about what forces nuclei to join.',
          'Yes. Nuclei push each other away, so they join only where it is extremely hot and dense.',
          'Fusion is not burning, so it doesn’t use oxygen. Think about the conditions in the core.',
          'We see light from the surface, not the core. Think about what forces nuclei to join.',
        ],
      },
      practice: [
        'Which claim about fusion do these data best support',
        'What does hydrogen fusion in the Sun’s core produce',
        'How does the mass of the helium made by fusion compare',
        'Which path does energy follow',
        'A student says the Sun burns like a campfire',
        'Which change in a star’s core would increase the rate of fusion',
        'Based on the data, about how long is one sunspot cycle',
        'Why do sunspots look darker',
      ],
      written: 'Explain how the Sun produces its energy',
    },
    {
      title: 'A star’s mass decides its life',
      idea: 'The more mass a star has, the faster it uses up its hydrogen. Massive stars are hot, bright and short-lived. Small stars are cool and dim, and they last far longer.',
      note: 'Your reference tables include an H-R diagram, which plots brightness against surface temperature. Hot stars are on the left and bright stars are at the top. Most stars, including the Sun, are on the main sequence, where they fuse hydrogen into helium.\n\nWhen the hydrogen in the core runs out:\nSun-like star: red giant → planetary nebula → white dwarf\nMassive star: supergiant → supernova → neutron star or black hole',
      example: {
        problem: 'Star A has 20 times the mass of the Sun. Star B has half the mass of the Sun. Which one runs out of hydrogen first, and how does it end?',
        figure: {
          label: 'A sketch of an H-R diagram. Hotter stars are on the left and brighter stars are at the top. The main sequence runs from upper left to lower right. Star A is at the upper left, the Sun is in the middle and Star B is at the lower right.',
          width: 230, height: 170,
          lines: [
            { from: [30, 12], to: [30, 140], muted: true }, { from: [30, 140], to: [220, 140], muted: true },
            { from: [48, 26], to: [95, 56] }, { from: [95, 56], to: [140, 86] }, { from: [140, 86], to: [205, 128] },
          ],
          points: [{ at: [62, 35], accent: true }, { at: [130, 79] }, { at: [175, 109], accent: true }],
          labels: [
            { at: [70, 32], text: 'Star A', accent: true }, { at: [138, 77], text: 'Sun' }, { at: [183, 106], text: 'Star B', accent: true },
            { at: [30, 158], text: 'hotter' }, { at: [180, 158], text: 'cooler' },
            { at: [36, 14], text: 'brighter' }, { at: [36, 134], text: 'dimmer' },
          ],
        },
        steps: [
          { math: 'Star A has much stronger gravity', why: 'Its larger mass squeezes the core, making it hotter and denser.' },
          { math: 'Star A fuses hydrogen much faster', why: 'It has more fuel but uses it up in millions of years. Star B’s fuel lasts many billions of years.' },
          { math: 'Star A becomes a supergiant', why: 'Its core fuses heavier and heavier elements, such as carbon, oxygen and silicon. This stops at iron.' },
          { math: 'Star A ends in a supernova', why: 'The core collapses and the star explodes. Many elements heavier than iron form in violent events like this.' },
        ],
        check: 'Compare the Sun: it lasts about 10 billion years on the main sequence and will end as a white dwarf.',
      },
      tryIt: {
        question: 'Star X has 10 times the mass of the Sun. How will its lifetime compare with the Sun’s?',
        choices: [
          'Longer, because it has more hydrogen',
          'The same, because both are made mostly of hydrogen',
          'Shorter, because it starts with less hydrogen',
          'Shorter, because it fuses hydrogen much faster',
        ],
        correct: 3,
        feedback: [
          'It does have more hydrogen, but it uses it far faster. Which effect wins?',
          'They are made of similar material, but mass changes how fast the fuel is used.',
          'The lifetime is shorter, but a more massive star starts with more hydrogen, not less.',
          'Yes. It has about 10 times the fuel but uses it up thousands of times faster.',
        ],
      },
      practice: [
        'Which relationship is shown by the four stars',
        'Which star will most likely end its life as a supernova',
        'Where would Star P be found on an H-R diagram',
        'Star S starts with more hydrogen than Star Q',
        'The Sun is about 4.6 billion years old',
        'Which sequence shows the life of a star with the same mass as the Sun',
        'How does a red giant compare with the Sun-like star',
        'Which conclusion about Star K is best supported',
        'Which statement about elements heavier than iron is correct',
      ],
      written: 'A star has 12 times the mass of the Sun',
    },
    {
      title: 'Evidence for the Big Bang',
      idea: 'The Big Bang theory says the universe began extremely hot and dense about 13.8 billion years ago. It has been expanding and cooling ever since.',
      note: 'Three kinds of evidence support it:\n\n1. Redshift. Light from distant galaxies is stretched to longer, redder wavelengths. The farther away a galaxy is, the faster it is moving away.\n\n2. Cosmic microwave background. Faint radiation left over from the hot, early universe reaches us from every direction.\n\n3. Elements. The early universe was about 75% hydrogen and 25% helium by mass, just as the theory predicts. Stars made nearly all the heavier elements later.',
      example: {
        problem: 'In a lab, hydrogen makes a line at 656 nm. In a distant galaxy’s light, the same line is at 689 nm. What does this tell us?',
        figure: {
          label: 'Two strips of a spectrum. The hydrogen line is at 656 nanometers in the lab and at 689 nanometers in the galaxy’s light, closer to the red end.',
          width: 230, height: 130,
          lines: [
            ...strip(22), ...strip(76),
            { from: [nm(656), 22], to: [nm(656), 48] },
            { from: [nm(689), 76], to: [nm(689), 102], accent: true },
            { from: [nm(656), 62], to: [nm(689), 62], accent: true },
            { from: [nm(689), 62], to: [nm(689) - 7, 56], accent: true }, { from: [nm(689), 62], to: [nm(689) - 7, 68], accent: true },
          ],
          labels: [
            { at: [20, 16], text: 'Lab: 656 nm' }, { at: [118, 16], text: 'longer (red) →' },
            { at: [20, 120], text: 'Galaxy: 689 nm', accent: true },
          ],
        },
        steps: [
          { math: '656 nm → 689 nm', why: 'The wavelength from the galaxy is longer.' },
          { math: 'This is a redshift', why: 'Red is the long-wavelength end of visible light. The light was stretched on its way to us.' },
          { math: 'The galaxy is moving away', why: 'A shift to shorter wavelengths, a blueshift, would mean it was moving toward us.' },
          { math: 'The universe is expanding', why: 'One galaxy can’t show this alone. But nearly all distant galaxies are redshifted, and farther ones are redshifted more.' },
        ],
        check: 'Now run the expansion backward: everything was once closer together, hotter and denser. That is the Big Bang.',
      },
      tryIt: {
        question: 'Galaxy M is 100 million light-years away. Galaxy N is 400 million light-years away. What would you expect their light to show?',
        choices: [
          'Galaxy N has the larger redshift',
          'Galaxy M has the larger redshift',
          'Both have the same redshift',
          'Galaxy N has a blueshift',
        ],
        correct: 0,
        feedback: [
          'Yes. Galaxy N is farther away, so it is moving away faster and its light is stretched more.',
          'It’s the other way around. Which galaxy is moving away faster?',
          'Redshift depends on how fast a galaxy is moving away, and that changes with distance.',
          'A blueshift would mean it is moving toward us. Distant galaxies are moving away.',
        ],
      },
      practice: [
        'Which statement best describes the pattern in the galaxy data',
        'Another galaxy is 600 million light-years away',
        'Which observation would astronomers use to find how fast',
        'How does the pattern in the galaxy data support the Big Bang theory',
        'Which statement describes the cosmic microwave background',
        'The cosmic microwave background began as radiation with much shorter wavelengths',
        'Where did most of the heavier elements in the Sun come from',
        'Light from the Andromeda Galaxy, a near neighbor',
        'Which set of observations supports the Big Bang theory',
      ],
      written: 'Describe one piece of evidence that the universe is expanding',
    },
  ],
}

/** The teaching screen for a lesson, or null when the lesson has none. */
export function getLearnLesson(topic, lessonIndex) {
  return LEARN[topic]?.[lessonIndex] ?? null
}
