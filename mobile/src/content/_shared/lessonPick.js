/**
 * Which questions a lesson asks when its slice of the bank holds more than fit.
 *
 * The pick is random but comes from one of PICKS numbered picks, so a share code
 * (utils/shareCode.js) can name the exact set a friend should get.
 */
export const PICKS = 32

let forcedPick = null

/** Run `build` with every lesson pick inside it fixed to `pick`. */
export function withLessonPick(pick, build) {
  const previous = forcedPick
  forcedPick = pick
  try { return build() } finally { forcedPick = previous }
}

/** Up to `size` questions from `slice`. */
export function pickForLesson(slice, size) {
  if (slice.length <= size) return [...slice]
  const random = mulberry32(forcedPick ?? Math.floor(Math.random() * PICKS))
  const a = [...slice]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, size)
}

// Small seeded generator: the same seed gives the same sequence on every device.
function mulberry32(seed) {
  let a = seed
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
