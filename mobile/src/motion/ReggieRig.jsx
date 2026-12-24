import React, { memo, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { POSES, isOpenEye, reggieLayer, withGradientId } from '../components/reggie/reggieCharacter'
import { NATIVE_DRIVER, SPRING } from './tokens'
import { DIZZY, ENTER, FIDGETS, POKES, makeJoints, play } from './reggieMoves'

// Where each part turns, in artwork units.
const PIVOT = {
  ground: [252, 428], tail: [154, 352], cap: [250, 146], eye: [298, 226],
  rest_l: [152, 314], up_l: [156, 288], droop_l: [152, 336], tuck_l: [156, 346],
  rest_r: [352, 314], up_r: [350, 288], droop_r: [352, 336], tuck_r: [348, 346],
  wave_r: [346, 284], think_r: [346, 366], thumb_r: [346, 304],
}

const PUPIL_TRAVEL = 13      // the pupil stays inside the white
const FACE_MS = 1000         // how long a tap's expression lasts
const DIZZY_TAPS = 5
const DIZZY_WINDOW_MS = 2500

const timing = (v, toValue, duration, easing = Easing.inOut(Easing.quad)) =>
  Animated.timing(v, { toValue, duration, easing, useNativeDriver: NATIVE_DRIVER })
const degrees = (v) => v.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] })
// As numbers: React Native's string form ('45.3px 60px') misreads decimals.
const originAt = ([x, y], k) => [x * k, y * k, 0]
const between = (min, max) => min + Math.random() * (max - min)

/** One part of the artwork on its own full-size layer, turning about `pivot`. */
const Layer = memo(function Layer({ part, variant, size, pivot, opacity, transform }) {
  const k = size / 512
  const id = useId()
  const xml = useMemo(() => withGradientId(reggieLayer(part, variant), id), [part, variant, id])
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        pivot && { transformOrigin: originAt(pivot, k) },
        opacity != null && { opacity },
        transform && { transform },
      ]}
    >
      <SvgXml xml={xml} width={size} height={size} />
    </Animated.View>
  )
})

/**
 * Reggie with joints. Transforms and opacity only, on the native driver, so he
 * keeps moving at full frame rate while JS is busy. Use <AnimatedReggie>, which
 * also handles Reduce Motion and taps.
 *
 * lively  breathe and fidget while holding a pose (off where a student is
 *         reading; he still blinks and reacts)
 * look    { x, y } from -1 to 1: what his eye follows
 * saying  text he is speaking; his mouth moves when it changes
 * ref     { poke() → 'dizzy' | 'poke' }
 */
export default function ReggieRig({ ref, pose = 'idle', size = 120, lively = true, look, saying }) {
  const j = useRef(null)
  if (!j.current) {
    j.current = {
      ...makeJoints(),
      breath: new Animated.Value(0), lid: new Animated.Value(1), talk: new Animated.Value(0),
      lookX: new Animated.Value(0), lookY: new Animated.Value(0), drift: new Animated.Value(0),
    }
  }
  const v = j.current
  const k = size / 512

  const [face, setFace] = useState(null)       // a tap's expression, over the pose's own
  const pokes = useRef({ count: 0, times: [] })
  const faceTimer = useRef(null)
  const gazing = useRef(false)                 // the caller is steering his eye
  gazing.current = !!look

  const base = POSES[pose] ?? POSES.idle
  const { eye = 'open', mouth = 'smile' } = face ?? base
  const eyeIsOpen = isOpenEye(eye)

  // ── Taking a pose ──
  useEffect(() => {
    setFace(null)
    const move = play(v, (ENTER[pose] ?? ENTER.idle)(v))
    return () => { move.stop(); clearTimeout(faceTimer.current) }
  }, [pose])

  // ── Breathing: deeper and slower asleep ──
  useEffect(() => {
    if (!lively) { v.breath.setValue(0); return }
    const ms = pose === 'sleep' ? 1900 : 1300
    const loop = Animated.loop(Animated.sequence([timing(v.breath, 1, ms), timing(v.breath, 0, ms)]))
    loop.start()
    return () => loop.stop()
  }, [lively, pose === 'sleep'])

  // ── Zzz drift up while he sleeps ──
  useEffect(() => {
    if (pose !== 'sleep') return
    v.drift.setValue(0)
    const loop = Animated.loop(timing(v.drift, 1, 3200, Easing.linear))
    loop.start()
    return () => loop.stop()
  }, [pose])

  // ── Blinking ──
  useEffect(() => {
    if (!eyeIsOpen) return
    let timer, blink
    const next = () => {
      timer = setTimeout(() => {
        blink = Animated.sequence([timing(v.lid, 0, 70), timing(v.lid, 1, 110)])
        blink.start()
        next()
      }, between(2600, 5600))
    }
    next()
    return () => { clearTimeout(timer); blink?.stop(); v.lid.setValue(1) }
  }, [eyeIsOpen])

  // ── Eye: follow what the caller points at, otherwise straight ahead ──
  const lookAt = useCallback((x, y) => {
    for (const [value, target] of [[v.lookX, x], [v.lookY, y]]) {
      Animated.spring(value, { toValue: target, ...SPRING.gentle, useNativeDriver: NATIVE_DRIVER }).start()
    }
  }, [])
  useEffect(() => { lookAt(look?.x ?? 0, look?.y ?? 0) }, [look?.x, look?.y])

  // ── Fidgets ──
  useEffect(() => {
    const moves = FIDGETS[pose]
    if (!lively || !moves) return
    let timer, back
    const next = () => {
      timer = setTimeout(() => {
        const glance = pose === 'idle' && !gazing.current && Math.random() < 0.5
        if (glance) {
          lookAt(Math.random() < 0.5 ? -1 : 1, between(-0.4, 0.5))
          back = setTimeout(() => { if (!gazing.current) lookAt(0, 0) }, 900)
        } else {
          play(v, moves[Math.floor(Math.random() * moves.length)](v))
        }
        next()
      }, between(3200, 6500))
    }
    next()
    return () => { clearTimeout(timer); clearTimeout(back) }
  }, [pose, lively])

  // ── Talking ──
  useEffect(() => {
    if (!saying) return
    const syllables = Math.min(12, Math.max(3, Math.round(saying.length / 9)))
    const flap = Animated.sequence(
      Array.from({ length: syllables }, () => [timing(v.talk, 1, 70), timing(v.talk, 0, 100)]).flat(),
    )
    flap.start()
    return () => { flap.stop(); v.talk.setValue(0) }
  }, [saying])

  // ── Taps ──
  useImperativeHandle(ref, () => ({
    poke() {
      const p = pokes.current
      const now = Date.now()
      p.times = [...p.times.filter((t) => now - t < DIZZY_WINDOW_MS), now]
      const dizzy = p.times.length >= DIZZY_TAPS
      if (dizzy) p.times = []
      const { face: worn, move } = dizzy ? DIZZY : POKES[p.count++ % POKES.length]
      play(v, move(v))
      if (dizzy) {
        const ring = Array.from({ length: 17 }, (_, i) => (i / 8) * 2 * Math.PI)
        const roll = (value, fn) => Animated.sequence([...ring.map((a) => timing(value, fn(a), 75, Easing.linear)), timing(value, 0, 120)])
        Animated.parallel([roll(v.lookX, Math.cos), roll(v.lookY, Math.sin)]).start()
      }
      setFace(worn)
      clearTimeout(faceTimer.current)
      faceTimer.current = setTimeout(() => setFace(null), dizzy ? 1500 : FACE_MS)
      return dizzy ? 'dizzy' : 'poke'
    },
  }), [])

  // ── Joints → transforms (built once per size) ──
  const t = useRef({})
  if (t.current.size !== size) {
    const units = (value) => Animated.multiply(value, k)
    const travel = (value) => value.interpolate({ inputRange: [-1, 1], outputRange: [-PUPIL_TRAVEL * k, PUPIL_TRAVEL * k] })
    const height = Animated.multiply(v.squash, v.breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }))
    const lift = { inputRange: [-90, 0], extrapolate: 'clamp' }
    t.current = {
      size,
      hop:    [{ translateY: units(v.y) }],
      torso:  [
        { rotate: degrees(v.sway) },
        { scaleX: v.squash.interpolate({ inputRange: [0.8, 1, 1.2], outputRange: [1.14, 1, 0.9] }) },
        { scaleY: height },
      ],
      tail:   [{ rotate: degrees(v.tail) }],
      armL:   [{ rotate: degrees(v.armL) }],
      armR:   [{ rotate: degrees(v.armR) }],
      cap:    [{ translateY: units(v.capY) }, { rotate: degrees(v.capR) }],
      lid:    [{ scaleY: v.lid.interpolate({ inputRange: [0, 1], outputRange: [0.06, 1] }) }],
      pupil:  [{ translateX: travel(v.lookX) }, { translateY: travel(v.lookY) }],
      lidLine: v.lid.interpolate({ inputRange: [0, 0.25, 0.3], outputRange: [1, 1, 0], extrapolate: 'clamp' }),
      shut:   v.talk.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [1, 1, 0, 0] }),
      agape:  v.talk.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [0, 0, 1, 1] }),
      shadow: { opacity: v.y.interpolate({ ...lift, outputRange: [0.08, 0.2] }), transform: [{ scaleX: v.y.interpolate({ ...lift, outputRange: [0.62, 1] }) }] },
    }
  }
  const m = t.current

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        pointerEvents="none"
        style={[{
          position: 'absolute', left: 150 * k, top: 420 * k, width: 212 * k, height: 26 * k,
          borderRadius: 106 * k, backgroundColor: '#000',
        }, m.shadow]}
      />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: m.hop }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: originAt(PIVOT.ground, k), transform: m.torso }]}>
          <Layer part="tail" size={size} pivot={PIVOT.tail} transform={m.tail} />
          <Layer part="spikes" size={size} />
          <Layer part="arm" variant={base.armL} size={size} pivot={PIVOT[base.armL]} transform={m.armL} />
          <Layer part="body" size={size} />
          <Layer part="cap" size={size} pivot={PIVOT.cap} transform={m.cap} />
          {eyeIsOpen ? (
            <>
              <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: originAt(PIVOT.eye, k), transform: m.lid }]}>
                <Layer part="eyeWhite" variant={eye} size={size} />
                <Layer part="pupil" variant={eye} size={size} transform={m.pupil} />
              </Animated.View>
              <Layer part="eyeClosed" variant="blink" size={size} opacity={m.lidLine} />
            </>
          ) : (
            <Layer part="eyeClosed" variant={eye} size={size} />
          )}
          <Layer part="mouth" variant={mouth} size={size} opacity={m.shut} />
          <Layer part="mouth" variant="open" size={size} opacity={m.agape} />
          <Layer part="arm" variant={base.armR} size={size} pivot={PIVOT[base.armR]} transform={m.armR} />
        </Animated.View>
        <Layer part="feet" variant={base.pose} size={size} />
      </Animated.View>
      {(base.props ?? []).map((p) => {
        const Prop = PROPS[p]
        return Prop ? <Prop key={p} v={v} size={size} /> : null
      })}
    </View>
  )
}

// ── Props that belong to a pose ──────────────────────────────────────────────

const CONFETTI = [
  ['#FF5A5F', -190, 150, 15], ['#34B3F1', 180, 170, 13], ['#7C5CFC', -120, 210, 12], ['#FFC93C', 120, 230, 14],
  ['#1FC36B', 230, 90, 12], ['#FFC93C', -230, 80, 11], ['#7C5CFC', 60, 250, 11], ['#FF5A5F', -50, 240, 12],
]

function Confetti({ v, size }) {
  const k = size / 512
  return CONFETTI.map(([color, dx, rise, r], i) => (
    <Animated.View
      key={i}
      pointerEvents="none"
      style={{
        position: 'absolute', left: (252 - r) * k, top: 170 * k, width: r * 2 * k, height: r * 1.1 * k,
        borderRadius: 3 * k, backgroundColor: color,
        opacity: v.fx.interpolate({ inputRange: [0, 0.03, 0.75, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateX: v.fx.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dx * 0.85 * k, dx * k] }) },
          { translateY: v.fx.interpolate({ inputRange: [0, 0.35, 0.6, 1], outputRange: [0, -rise * k, -rise * 0.8 * k, 60 * k] }) },
          { rotate: v.fx.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 540}deg`] }) },
        ],
      }}
    />
  ))
}

const Sparkles = ({ v, size }) => (
  <Layer part="prop" variant="sparkles" size={size} opacity={v.fx}
    transform={[{ scale: v.fx.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.6, 1.1, 1] }) }]} />
)

const Tear = ({ v, size }) => (
  <Layer part="prop" variant="tear" size={size}
    opacity={v.fx.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] })}
    transform={[{ translateY: v.fx.interpolate({ inputRange: [0, 1], outputRange: [0, 80 * (size / 512)] }) }]} />
)

const ThoughtBubble = ({ v, size }) => (
  <Layer part="prop" variant="think" size={size} pivot={[338, 224]}
    opacity={v.fx.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' })}
    transform={[
      { translateY: v.breath.interpolate({ inputRange: [0, 1], outputRange: [0, -10 * (size / 512)] }) },
      { scale: v.fx.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
    ]} />
)

const Zzz = ({ v, size }) => (
  <Layer part="prop" variant="zzz" size={size}
    opacity={v.drift.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 1, 1, 0] })}
    transform={[
      { translateY: v.drift.interpolate({ inputRange: [0, 1], outputRange: [24 * (size / 512), -30 * (size / 512)] }) },
      { translateX: v.drift.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 8 * (size / 512), 0] }) },
    ]} />
)

const PROPS = { confetti: Confetti, sparkles: Sparkles, tear: Tear, think: ThoughtBubble, zzz: Zzz }
