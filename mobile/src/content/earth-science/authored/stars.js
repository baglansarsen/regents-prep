// Original practice questions for the Stars & the Big Bang unit. None of these
// come from a Regents exam. They follow the format of the Earth and Space
// Sciences exam, where several questions share one set of data, and cover
// HS-ESS1-1, HS-ESS1-2 and HS-ESS1-3.
//
// Taught by the lessons in ../learn.js, which name questions by their opening words.

const topic = 'Stars & the Big Bang'

const SUN_LAYERS = 'Approximate conditions inside the Sun\n'
  + 'Core: 15,000,000 °C, density 150 g/cm³\n'
  + 'Top of the radiative zone: 2,000,000 °C, density 0.2 g/cm³\n'
  + 'Photosphere (visible surface): 5,500 °C, density less than 0.000001 g/cm³'

const SUNSPOT_PEAKS = 'Years when the number of sunspots reached a peak: 1989, 2001, 2014, 2024'

const FOUR_STARS = 'Four main-sequence stars (example data)\n'
  + 'Star P: 0.2 times the Sun’s mass, 3,200 K, lasts hundreds of billions of years\n'
  + 'Star Q: 1 times the Sun’s mass, 5,800 K, lasts about 10 billion years\n'
  + 'Star R: 3 times the Sun’s mass, 11,000 K, lasts about 400 million years\n'
  + 'Star S: 15 times the Sun’s mass, 30,000 K, lasts about 12 million years'

const CORE_MATERIAL = 'What two stars contain (example data)\n'
  + 'Star J: mostly hydrogen, with helium building up in the core\n'
  + 'Star K: an iron core surrounded by layers of silicon, oxygen, carbon and helium'

const GALAXIES = 'Four galaxies (example data)\n'
  + 'Galaxy 1: 50 million light-years away, moving away at 1,100 km/s\n'
  + 'Galaxy 2: 200 million light-years away, moving away at 4,400 km/s\n'
  + 'Galaxy 3: 400 million light-years away, moving away at 8,800 km/s\n'
  + 'Galaxy 4: 800 million light-years away, moving away at 17,600 km/s'

const ELEMENTS = 'Approximate make-up by mass\n'
  + 'Early universe: 75% hydrogen, 25% helium, almost nothing heavier\n'
  + 'The Sun when it formed: 71% hydrogen, 27% helium, 2% heavier elements'

const questions = [
  // ── Lesson 1: how stars make energy ──
  {
    text: 'Which claim about fusion do these data best support?',
    context: SUN_LAYERS,
    choices: [
      'Fusion happens at the surface, because light leaves from there.',
      'Fusion happens equally in every layer, because every layer contains hydrogen.',
      'Fusion happens in the core, because temperature and density are highest there.',
      'Fusion happens in the radiative zone, because its density is lower than the core’s.',
    ],
    correct: 2, difficulty: 1, skill: 'data',
    explanation: 'Hydrogen nuclei repel each other. They join only where it is extremely hot and dense, and the data show that is the core.',
    diveDeep: 'All of these layers contain hydrogen, so having hydrogen is not enough. High temperature makes nuclei move fast enough to get very close, and high density makes collisions common. The core is about 750 times denser than the top of the radiative zone. When a question asks which claim is supported by data, pick the claim whose reason you can point to in the numbers.',
  },
  {
    text: 'What does hydrogen fusion in the Sun’s core produce?',
    choices: ['Helium and energy', 'Oxygen and energy', 'Hydrogen and carbon dioxide', 'Uranium and energy'],
    correct: 0, difficulty: 1,
    explanation: 'Hydrogen nuclei join to form helium, and a small amount of mass becomes energy.',
    diveDeep: 'In the Sun this takes several steps. Hydrogen nuclei first form deuterium (hydrogen-2), then helium-3, and finally helium-4. Energy is released along the way. Carbon and oxygen form only later in a star’s life, when the core is hot enough for helium to fuse.',
  },
  {
    text: 'How does the mass of the helium made by fusion compare with the mass of the hydrogen that formed it?',
    choices: [
      'It is slightly greater, because energy was absorbed.',
      'It is exactly the same, because mass never changes.',
      'It is much less, because most of the hydrogen is destroyed.',
      'It is slightly less, because some mass became energy.',
    ],
    correct: 3, difficulty: 2,
    explanation: 'The helium has about 0.7% less mass than the hydrogen that formed it. That missing mass became energy.',
    diveDeep: 'Einstein’s equation E = mc² says mass can become energy. Because c² is a huge number, a tiny amount of mass gives a huge amount of energy. In everyday chemical reactions the change in mass is far too small to measure, which is why “mass never changes” works in chemistry class but not in the core of a star.',
  },
  {
    text: 'Which path does energy follow from where it is produced to the Sun’s visible surface?',
    choices: [
      'photosphere → convective zone → radiative zone → core',
      'core → radiative zone → convective zone → photosphere',
      'core → photosphere → radiative zone → convective zone',
      'radiative zone → core → convective zone → photosphere',
    ],
    correct: 1, difficulty: 1,
    explanation: 'Energy starts in the core, passes through the radiative zone and then the convective zone, and leaves from the photosphere.',
    diveDeep: 'The names tell you how the energy moves. In the radiative zone it travels as radiation, which is absorbed and given off again many times. In the convective zone, hot gas rises and cooler gas sinks, as in a pot of heated water. The photosphere is the “light sphere”, the layer we see.',
  },
  {
    text: 'A student says the Sun burns like a campfire. Which response best corrects the student?',
    choices: [
      'The Sun burns hydrogen with oxygen, but a campfire burns wood.',
      'The Sun is hotter, but the process is the same.',
      'The Sun joins nuclei to form a new element, but burning only rearranges atoms.',
      'The Sun splits large nuclei apart, but a campfire joins them.',
    ],
    correct: 2, difficulty: 2,
    explanation: 'Fusion joins nuclei and makes a new element. Burning is a chemical reaction, so the atoms are rearranged but stay the same elements.',
    diveDeep: 'Exam questions sometimes say “hydrogen burning” on a star diagram. There it means hydrogen fusion, not fire. Also watch for fission: that is splitting large nuclei, which is what nuclear power plants do. Stars run on fusion.',
  },
  {
    text: 'Which change in a star’s core would increase the rate of fusion?',
    choices: [
      'Higher temperature and higher pressure',
      'Lower temperature and higher pressure',
      'Higher temperature and less hydrogen',
      'Lower temperature and lower pressure',
    ],
    correct: 0, difficulty: 2,
    explanation: 'Fusion speeds up when nuclei move faster and are packed closer together. That means higher temperature and higher pressure.',
    diveDeep: 'This idea explains the next lesson. A more massive star has stronger gravity, which squeezes its core harder. The core gets hotter and denser, so fusion runs much faster and the star uses up its hydrogen sooner.',
  },
  {
    text: 'Based on the data, about how long is one sunspot cycle?',
    context: SUNSPOT_PEAKS,
    choices: ['About 5 years', 'About 11 years', 'About 22 years', 'About 35 years'],
    correct: 1, difficulty: 2, skill: 'data',
    explanation: 'The peaks are 12, 13 and 10 years apart, which averages between 11 and 12 years.',
    diveDeep: 'A quick way to average: from the first peak to the last is 2024 − 1989 = 35 years, and that covers 3 cycles, so 35 ÷ 3 is about 12 years. Over many more cycles the average is about 11. If you chose 35 years, you found the total time instead of the time for one cycle.',
  },
  {
    text: 'Why do sunspots look darker than the rest of the Sun’s surface?',
    choices: [
      'They are holes that show the core.',
      'They are shadows of planets.',
      'They are places where fusion has stopped.',
      'They are cooler than the surface around them.',
    ],
    correct: 3, difficulty: 1,
    explanation: 'Sunspots are cooler than the surface around them, so they give off less light and look darker.',
    diveDeep: 'Strong magnetic fields slow the flow of hot gas to the surface at a sunspot. The spot is still thousands of degrees, just cooler than its surroundings. Fusion happens only in the core, far below. Here is the surprising part: when there are more sunspots, the Sun gives off slightly more energy overall, because bright areas also increase.',
  },
  {
    type: 'written',
    text: 'Explain how the Sun produces its energy. Name the process, say where it happens, and describe what changes.',
    difficulty: 4,
    modelAnswer: 'The Sun produces energy by nuclear fusion in its core, where temperature and pressure are extremely high. Hydrogen nuclei join to form helium. The helium has slightly less mass than the hydrogen, and the missing mass becomes energy.',
    explanation: 'A complete answer names fusion, places it in the core, and says that hydrogen becomes helium and energy.',
    diveDeep: 'Check your answer for three things: the process (fusion), the place (core) and the change (hydrogen to helium, releasing energy). Saying “the Sun burns gas” is not enough, because burning is a different process.',
  },

  // ── Lesson 2: a star's mass decides its life ──
  {
    text: 'Which relationship is shown by the four stars?',
    context: FOUR_STARS,
    choices: [
      'The greater the mass, the cooler the star.',
      'The greater the mass, the longer the star lasts.',
      'The greater the mass, the shorter the time the star lasts.',
      'Mass and lifetime are not related.',
    ],
    correct: 2, difficulty: 1, skill: 'data',
    explanation: 'From Star P to Star S, mass goes up while lifetime drops from hundreds of billions of years to about 12 million.',
    diveDeep: 'This is an inverse relationship: as one goes up, the other goes down. The drop is steep. Star S has 15 times the mass of Star Q but lasts only about 1/800 as long. The data also show that more massive main-sequence stars are hotter.',
  },
  {
    text: 'Which star will most likely end its life as a supernova?',
    context: FOUR_STARS,
    choices: ['Star P', 'Star Q', 'Star R', 'Star S'],
    correct: 3, difficulty: 1, skill: 'data',
    explanation: 'Only stars with more than about 8 to 10 times the Sun’s mass explode as supernovas. Star S has 15 times the Sun’s mass.',
    diveDeep: 'Star Q has the same mass as the Sun, and Star R, at 3 times that mass, is still well below the limit. Both will swell into giants, shed their outer layers and leave a white dwarf. The Life Cycles of Stars model in the reference tables shows the two paths, so you don’t need to memorize them.',
  },
  {
    text: 'Where would Star P be found on an H-R diagram?',
    context: FOUR_STARS,
    choices: [
      'Upper left, because it is hot and bright',
      'Lower right, because it is cool and dim',
      'Upper right, because it is cool and bright',
      'Lower left, because it is hot and dim',
    ],
    correct: 1, difficulty: 3, skill: 'reference',
    explanation: 'Star P is a small, cool main-sequence star, so it is dim. Cool stars are on the right and dim stars are at the bottom.',
    diveDeep: 'The temperature scale on an H-R diagram runs backward: hot is on the left. The other corners belong to other kinds of stars. Upper right is giants and supergiants (cool but huge, so bright). Lower left is white dwarfs (hot but tiny, so dim).',
  },
  {
    text: 'Star S starts with more hydrogen than Star Q. Why does Star S run out sooner?',
    context: FOUR_STARS,
    choices: [
      'Its stronger gravity makes its core hotter and denser, so fusion is much faster.',
      'Its hydrogen escapes into space before it can fuse.',
      'Its core is cooler, so it wastes most of its hydrogen.',
      'It is farther from Earth, so it ages faster.',
    ],
    correct: 0, difficulty: 3,
    explanation: 'More mass means stronger gravity, a hotter and denser core, and much faster fusion. The extra fuel can’t make up for that.',
    diveDeep: 'Think of two cars. One has a tank 15 times bigger but burns fuel more than 10,000 times faster, so it stops first. On a written question, give the full chain: more mass → stronger gravity → hotter, denser core → faster fusion → shorter life.',
  },
  {
    text: 'The Sun is about 4.6 billion years old and will spend about 10 billion years on the main sequence. What will most likely happen about 5 billion years from now?',
    choices: [
      'The Sun will explode as a supernova.',
      'The Sun will become a black hole.',
      'The Sun’s core will run low on hydrogen and the Sun will become a red giant.',
      'The Sun will become a hotter, more massive main-sequence star.',
    ],
    correct: 2, difficulty: 2,
    explanation: 'About 5 billion years from now the Sun will be near the end of its 10 billion years. Its core will run out of hydrogen and it will swell into a red giant.',
    diveDeep: 'Subtract first: 10 − 4.6 = 5.4 billion years left. Then use the Sun-like path: red giant → planetary nebula → white dwarf. Supernovas and black holes come only from much more massive stars, so you can cross those choices out as soon as you see that the star is the Sun.',
  },
  {
    text: 'Which sequence shows the life of a star with the same mass as the Sun?',
    choices: [
      'main sequence → supergiant → supernova → black hole',
      'main sequence → red giant → planetary nebula → white dwarf',
      'white dwarf → red giant → main sequence → planetary nebula',
      'main sequence → supernova → red giant → neutron star',
    ],
    correct: 1, difficulty: 1, skill: 'reference',
    explanation: 'A Sun-like star leaves the main sequence, becomes a red giant, sheds its outer layers as a planetary nebula, and leaves a white dwarf.',
    diveDeep: 'A planetary nebula has nothing to do with planets. It is the glowing gas a dying star sheds. The white dwarf left behind is the hot core, which no longer has fusion and slowly cools.',
  },
  {
    text: 'How does a red giant compare with the Sun-like star it formed from?',
    choices: [
      'It has a hotter surface and is dimmer.',
      'It has a hotter surface and is brighter.',
      'It has a cooler surface and is dimmer.',
      'It has a cooler surface and is brighter.',
    ],
    correct: 3, difficulty: 3, skill: 'reference',
    explanation: 'As the star swells, its surface cools and turns redder. It is brighter overall because its surface is so much larger.',
    diveDeep: 'On an H-R diagram the star moves up (brighter) and to the right (cooler). Cooler and brighter sounds wrong at first, but brightness depends on size as well as temperature. Be careful with absolute magnitude: that scale runs backward, so a brighter star has a lower number.',
  },
  {
    text: 'Which conclusion about Star K is best supported by the data?',
    context: CORE_MATERIAL,
    choices: [
      'It is a massive star near the end of its life.',
      'It is a young star that has just begun fusion.',
      'It is a small star that will last hundreds of billions of years.',
      'It is a star that has never had hydrogen.',
    ],
    correct: 0, difficulty: 3, skill: 'data',
    explanation: 'Only massive stars get hot enough to fuse elements all the way to iron, and iron forms at the very end of their lives.',
    diveDeep: 'A star’s core is a record of its age. Hydrogen fuses to helium first, then helium to carbon and oxygen, then heavier elements such as silicon, and finally iron. Each stage needs a higher temperature and lasts a shorter time. The Generalized Nucleosynthesis diagram in the reference tables shows these stages.',
  },
  {
    text: 'Which statement about elements heavier than iron is correct?',
    choices: [
      'They were all present at the start of the Big Bang.',
      'They form when the Sun fuses hydrogen.',
      'Many of them form in violent events such as supernovas.',
      'They form when a star’s surface cools.',
    ],
    correct: 2, difficulty: 2,
    explanation: 'The fusion that powers stars stops at iron. Many heavier elements, such as gold, form in violent events such as supernovas.',
    diveDeep: 'Fusing nuclei up to iron releases energy. Fusing iron uses up energy instead, so it can’t keep a star shining. Making heavier elements takes extra energy or a flood of neutrons, which exploding stars and colliding neutron stars provide. Some also form slowly inside giant stars.',
  },
  {
    type: 'written',
    text: 'A star has 12 times the mass of the Sun. Predict whether it will last longer or shorter than the Sun, and explain why.',
    difficulty: 4,
    modelAnswer: 'It will last a shorter time than the Sun. Its greater mass gives it stronger gravity, so its core is hotter and denser. Fusion happens much faster, and the star uses up its hydrogen sooner.',
    explanation: 'A complete answer makes the prediction (shorter) and links mass to a faster rate of fusion.',
    diveDeep: 'The prediction alone is only half the answer. The word “explain” means you need the reason: a faster rate of fusion. The strongest answers also say why fusion is faster, which is that stronger gravity makes the core hotter and denser.',
  },

  // ── Lesson 3: evidence for the Big Bang ──
  {
    text: 'Which statement best describes the pattern in the galaxy data?',
    context: GALAXIES,
    choices: [
      'Farther galaxies are moving away more slowly.',
      'Farther galaxies are moving away faster.',
      'All of the galaxies are moving away at the same speed.',
      'Nearby galaxies are moving toward Earth.',
    ],
    correct: 1, difficulty: 1, skill: 'data',
    explanation: 'As distance goes up from 50 to 800 million light-years, speed goes up from 1,100 to 17,600 km/s.',
    diveDeep: 'The relationship is proportional: when distance doubles from 200 to 400 million light-years, speed doubles from 4,400 to 8,800 km/s. On a graph this is a straight line through the origin. The exam calls this speed “recessional velocity”, which means how fast something is moving away.',
  },
  {
    text: 'Another galaxy is 600 million light-years away. Based on the pattern, about how fast is it moving away?',
    context: GALAXIES,
    choices: ['6,600 km/s', '8,800 km/s', '13,200 km/s', '26,400 km/s'],
    correct: 2, difficulty: 3, skill: 'data',
    explanation: '600 million light-years is 3 times as far as Galaxy 2, so the speed is 3 × 4,400 = 13,200 km/s.',
    diveDeep: 'You can also check by position. 600 is halfway between Galaxy 3 (400) and Galaxy 4 (800), and 13,200 is halfway between 8,800 and 17,600. If a choice falls outside the speeds of the galaxies on either side, you can cross it out right away.',
  },
  {
    text: 'Which observation would astronomers use to find how fast a distant galaxy is moving away?',
    choices: [
      'How far the lines in its spectrum have shifted toward red',
      'How many stars it contains',
      'What shape it has',
      'Which constellation it appears in',
    ],
    correct: 0, difficulty: 1,
    explanation: 'The larger the redshift, the faster the galaxy is moving away.',
    diveDeep: 'Each element makes its own pattern of lines in a spectrum. Astronomers find a pattern they know, such as hydrogen’s, and measure how far it has moved from where it appears in a lab. A shift to longer wavelengths is a redshift. The galaxy does not have to look red.',
  },
  {
    text: 'How does the pattern in the galaxy data support the Big Bang theory?',
    context: GALAXIES,
    choices: [
      'It shows that Earth is at the center of the universe.',
      'It shows that galaxies are slowing down and will soon stop.',
      'It shows that new galaxies form only near Earth.',
      'It shows that the universe is expanding, so it was once much smaller and denser.',
    ],
    correct: 3, difficulty: 2,
    explanation: 'If galaxies are moving apart now, they were closer together in the past. That fits a universe that began small, hot and dense.',
    diveDeep: 'Doesn’t everything moving away from us mean that we are at the center? No. Think of raisin bread rising: every raisin sees the others move away, and the farther ones move away faster. An observer in any galaxy would see the same pattern.',
  },
  {
    text: 'Which statement describes the cosmic microwave background?',
    choices: [
      'Light from the nearest stars, seen only at night',
      'Radiation left over from the hot, early universe, coming from every direction',
      'Radio signals sent out by satellites around Earth',
      'Energy released by fusion in the Sun’s core',
    ],
    correct: 1, difficulty: 1,
    explanation: 'The cosmic microwave background is radiation left over from the early universe. It reaches us from every part of the sky.',
    diveDeep: 'At first the universe was so hot that light kept scattering off loose particles. About 380,000 years after the Big Bang it had cooled enough for atoms to form, so light could travel freely. We still detect that light today. Coming from every direction is the clue that it belongs to the whole universe and not to any one star or galaxy.',
  },
  {
    text: 'The cosmic microwave background began as radiation with much shorter wavelengths. Why does it reach us as microwaves today?',
    choices: [
      'The Sun’s heat changed it into microwaves.',
      'Earth’s atmosphere slowed it down.',
      'It was made by microwave ovens and radio towers.',
      'The expansion of the universe stretched its wavelengths.',
    ],
    correct: 3, difficulty: 2,
    explanation: 'As the universe expanded, it stretched the radiation traveling through it from short wavelengths to much longer ones.',
    diveDeep: 'This is the same idea as redshift in the light from galaxies, only much larger: these wavelengths have been stretched about 1,100 times. Longer wavelengths carry less energy, so the radiation also fits a much colder universe, now about 3 K.',
  },
  {
    text: 'Where did most of the heavier elements in the Sun come from?',
    context: ELEMENTS,
    choices: [
      'Older stars that made them and released them into space',
      'The first few minutes after the Big Bang',
      'Planets that fell into the Sun',
      'Hydrogen fusion in the Sun’s core',
    ],
    correct: 0, difficulty: 3, skill: 'data',
    explanation: 'The early universe had almost no heavier elements. Older stars made them, and the Sun formed later from gas that contained them.',
    diveDeep: 'This joins the second and third lessons. The Big Bang made hydrogen and helium. Stars fused those into heavier elements, then released them by shedding gas or exploding. So a star with almost no heavy elements is probably very old. The Sun’s core makes helium now, not heavier elements.',
  },
  {
    text: 'Light from the Andromeda Galaxy, a near neighbor of ours, is shifted toward shorter wavelengths. What does this show?',
    choices: [
      'Andromeda is moving away from us.',
      'The universe is not expanding.',
      'Andromeda is moving toward us.',
      'Andromeda is the farthest galaxy we can see.',
    ],
    correct: 2, difficulty: 2,
    explanation: 'A shift to shorter wavelengths is a blueshift, which means the galaxy is moving toward us.',
    diveDeep: 'This does not go against the Big Bang. Andromeda is close enough that gravity between it and our galaxy is stronger than the effect of expansion. Expansion shows up in distant galaxies, and those are redshifted. On Hubble’s graph, a few nearby galaxies have negative velocities for the same reason.',
  },
  {
    text: 'Which set of observations supports the Big Bang theory?',
    choices: [
      'Sunspots, ocean tides and phases of the Moon',
      'Redshift of distant galaxies, cosmic microwave background, and the amounts of hydrogen and helium',
      'Blueshift of all distant galaxies, sunspots, and the amounts of iron and gold',
      'Supernovas, planetary orbits and the age of the Sun',
    ],
    correct: 1, difficulty: 2,
    explanation: 'Redshift shows expansion, the cosmic microwave background is leftover radiation, and the hydrogen and helium match what the theory predicts.',
    diveDeep: 'Each piece answers a different question. Redshift: is the universe expanding? The background radiation: was it once hot and dense? Hydrogen and helium: did fusion happen in the first few minutes? A theory is strong when separate kinds of evidence all point the same way.',
  },
  {
    type: 'written',
    text: 'Describe one piece of evidence that the universe is expanding, and explain how it shows expansion.',
    difficulty: 4,
    modelAnswer: 'Light from distant galaxies is redshifted, which means its wavelengths have been stretched and the galaxies are moving away from us. Galaxies that are farther away have larger redshifts and are moving away faster. This pattern shows that the universe is expanding.',
    explanation: 'A complete answer names the evidence (redshift) and links it to galaxies moving away.',
    diveDeep: 'Name the evidence, say what it means, then connect it to expansion. If you write only “redshift”, you have named the evidence but not explained it. You could also use the cosmic microwave background: expansion stretched its wavelengths from much shorter ones into microwaves.',
  },
]

export const starsExam = {
  id: 'es-authored-stars-2026',
  subject: 'earth-science',
  year: 2026,
  session: 'Authored',
  totalMinutes: null,
  questions: questions.map((q, i) => ({ number: i + 1, part: q.type === 'written' ? 'C' : 'A', topic, ...q })),
}
