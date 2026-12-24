import { Animated, Easing } from 'react-native'
import { NATIVE_DRIVER, SPRING } from './tokens'

/**
 * Reggie's choreography, kept apart from how he is drawn (ReggieRig.jsx).
 *
 * A move is a set of tracks, one animation per joint: { y, armR, … }. A joint
 * the move leaves out springs back to rest, so any move can interrupt any other
 * without leaving him bent. Distances are in the artwork's 512-unit space and
 * angles are in degrees, clockwise.
 */
export const REST = {
  y: 0,        // hop height (negative = up)
  squash: 1,   // body height; the width compensates
  sway: 0,     // lean from the feet
  armL: 0,
  armR: 0,
  tail: 0,
  capY: 0,
  capR: 0,
  fx: 0,       // 0 → 1 drives the pose's prop (confetti, sparkles, tear, bubble)
}

export const makeJoints = () =>
  Object.fromEntries(Object.entries(REST).map(([k, rest]) => [k, new Animated.Value(rest)]))

const to = (v, toValue, duration, easing = Easing.inOut(Easing.quad)) =>
  Animated.timing(v, { toValue, duration, easing, useNativeDriver: NATIVE_DRIVER })
const spring = (v, toValue, config = SPRING.bouncy) =>
  Animated.spring(v, { toValue, ...config, useNativeDriver: NATIVE_DRIVER })
const wait = (ms) => Animated.delay(ms)
const seq = (...steps) => Animated.sequence(steps)
const swing = (v, angles, ms) => seq(...angles.map((a) => to(v, a, ms)))

// Crouch, spring up, land heavy, settle. The cap leaves his head a beat late.
const hop = (j, height, before = 0) => ({
  y:      seq(wait(before + 100), to(j.y, -height, 190, Easing.out(Easing.quad)), to(j.y, 0, 170, Easing.in(Easing.quad))),
  squash: seq(wait(before), to(j.squash, 0.84, 100), to(j.squash, 1.1, 120), to(j.squash, 1.03, 220), to(j.squash, 0.88, 70), spring(j.squash, 1)),
  capY:   seq(wait(before + 260), to(j.capY, -height * 0.32, 130, Easing.out(Easing.quad)), spring(j.capY, 0)),
})
const wag = (j, before = 0) => seq(wait(before), swing(j.tail, [16, -10, 14, -8, 8, 0], 100))
// Arms arrive by rotating up from his side rather than appearing in place.
const raise = (v, from, before = 0) => seq(to(v, from, 0), wait(before), spring(v, 0, { tension: 160, friction: 8 }))

/** Played once when he takes a pose. */
export const ENTER = {
  idle: (j) => ({
    armL: raise(j.armL, 16),
    armR: raise(j.armR, -16),
  }),
  wave: (j) => ({
    armR: seq(raise(j.armR, 95), swing(j.armR, [-16, 14, -16, 14, 0], 150)),
    sway: seq(wait(120), to(j.sway, -4, 260), wait(700), spring(j.sway, 0, SPRING.gentle)),
    tail: wag(j, 200),
  }),
  encourage: (j) => ({
    ...hop(j, 52),
    armR: seq(raise(j.armR, 70, 120), swing(j.armR, [-12, 6, 0], 110)),
    tail: wag(j, 250),
    fx:   seq(to(j.fx, 0, 0), wait(220), to(j.fx, 1, 520, Easing.out(Easing.quad))),
  }),
  celebrate: (j) => ({
    y:      seq(hop(j, 84).y, hop(j, 56).y),
    squash: seq(hop(j, 84).squash, wait(20)),
    armL:   seq(raise(j.armL, -110, 80), swing(j.armL, [14, -10, 14, -8, 0], 130)),
    armR:   seq(raise(j.armR, 110, 80), swing(j.armR, [-14, 10, -14, 8, 0], 130)),
    // Graduation-day cap toss: one full turn, back on his head.
    capY:   seq(wait(260), to(j.capY, -120, 330, Easing.out(Easing.quad)), to(j.capY, 0, 330, Easing.in(Easing.quad)), to(j.capY, 8, 60), spring(j.capY, 0)),
    capR:   seq(to(j.capR, 0, 0), wait(260), to(j.capR, 360, 660, Easing.inOut(Easing.sin)), to(j.capR, 0, 0)),
    tail:   wag(j, 300),
    fx:     seq(to(j.fx, 0, 0), wait(240), to(j.fx, 1, 1300, Easing.out(Easing.quad))),
  }),
  think: (j) => ({
    armR: raise(j.armR, 42),
    sway: spring(j.sway, 4, SPRING.gentle),
    capR: spring(j.capR, 3, SPRING.gentle),
    fx:   seq(to(j.fx, 0, 0), wait(180), to(j.fx, 1, 320, Easing.out(Easing.back(1.6)))),
  }),
  oops: (j) => ({
    sway:   swing(j.sway, [-6, 6, -4, 3, 0], 90),
    squash: seq(wait(300), to(j.squash, 0.93, 200), wait(420), spring(j.squash, 1, SPRING.gentle)),
    armL:   raise(j.armL, 34),
    armR:   raise(j.armR, -34),
    capR:   seq(wait(200), to(j.capR, 9, 160), wait(700), spring(j.capR, 0)),
    capY:   seq(wait(200), to(j.capY, 7, 160), wait(700), spring(j.capY, 0)),
    fx:     seq(to(j.fx, 0, 0), wait(380), to(j.fx, 1, 900, Easing.in(Easing.quad))),
  }),
  sleep: (j) => ({
    squash: spring(j.squash, 0.96, SPRING.gentle),
    capR:   spring(j.capR, 7, SPRING.gentle),
    capY:   spring(j.capY, 4, SPRING.gentle),
  }),
}

/** Small things he does while holding a pose, so he is never a loop. */
export const FIDGETS = {
  idle: [
    (j) => ({ tail: wag(j) }),
    (j) => ({ capR: seq(to(j.capR, -7, 140), to(j.capR, 4, 140), spring(j.capR, 0)) }),
    (j) => ({ sway: seq(to(j.sway, 4, 380), wait(500), to(j.sway, -3, 480), wait(300), spring(j.sway, 0, SPRING.gentle)) }),
    (j) => ({ armR: swing(j.armR, [-22, 4, -16, 0], 130) }),
  ],
  wave:      [(j) => ({ armR: swing(j.armR, [-16, 14, -16, 14, 0], 150), tail: wag(j) })],
  encourage: [(j) => ({ fx: to(j.fx, 1, 0), armR: swing(j.armR, [-12, 6, 0], 120), tail: wag(j) })],
  celebrate: [(j) => ({ fx: to(j.fx, 1, 0), ...hop(j, 40), armL: swing(j.armL, [14, -10, 0], 140), armR: swing(j.armR, [-14, 10, 0], 140) })],
  think:     [(j) => ({ fx: to(j.fx, 1, 0), sway: spring(j.sway, 4, SPRING.gentle), capR: spring(j.capR, 3), armR: swing(j.armR, [-5, 2, -5, 2, 0], 120) })],
}

/** What a tap gets, in turn. `face` is worn for the length of the move. */
export const POKES = [
  { face: { eye: 'happy', mouth: 'grin' }, move: (j) => ({ ...hop(j, 60), tail: wag(j, 200), armL: swing(j.armL, [30, -8, 0], 170), armR: swing(j.armR, [-30, 8, 0], 170) }) },
  { face: { eye: 'wink', mouth: 'grin' },  move: (j) => ({ sway: seq(to(j.sway, 7, 150), wait(350), spring(j.sway, 0)), capR: seq(to(j.capR, -12, 150), wait(350), spring(j.capR, 0)), tail: wag(j) }) },
  { face: { eye: 'open', mouth: 'open' },  move: (j) => {
    const { capY, capR } = ENTER.celebrate(j)
    return { capY, capR, squash: seq(to(j.squash, 0.86, 110), to(j.squash, 1.07, 130), spring(j.squash, 1)), tail: wag(j, 300) }
  } },
]

/** Tapped over and over: he loses his balance. */
export const DIZZY = {
  face: { eye: 'open', mouth: 'small' },
  move: (j) => ({ sway: swing(j.sway, [9, -9, 8, -7, 5, -3, 0], 180), capR: swing(j.capR, [-10, 10, -9, 8, -5, 3, 0], 180), armL: swing(j.armL, [26, 8, 24, 6, 0], 220), armR: swing(j.armR, [-26, -8, -24, -6, 0], 220) }),
}

/** Start a move; joints it does not mention return to rest. */
export function play(j, tracks) {
  const all = Object.keys(REST).map((k) => tracks[k] ?? spring(j[k], REST[k], SPRING.gentle))
  const move = Animated.parallel(all, { stopTogether: false })
  move.start()
  return move
}
