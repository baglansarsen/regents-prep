import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { useTheme } from '../context/ThemeContext'
import { REGGIE_COLORS, reggieLayer } from '../components/reggie/reggieCharacter'
import { NATIVE_DRIVER } from './tokens'
import { useReducedMotion } from './useReducedMotion'

/**
 * The opening: the whole screen is Reggie, close up and asleep. When the app is
 * ready he opens his eye, and we go in through the pupil.
 *
 * The first frame has to match the still launch image (SplashScreenLogo in the
 * iOS project, assets/splash-icon.png): this same artwork cropped to FACE_BOX,
 * 200pt wide, on the same green. Change both together.
 *
 * ready       the first screen is rendered underneath
 * long        a first visit: he looks around before we go in
 * onShown     this view is on screen, so the still image can go
 * onUncover   the app is about to show through
 */
const IMAGE_SIZE = 200
export const FACE_BOX = { x: 135, y: 70, size: 270 }
const EYE = { x: 298, y: 226 }
const PUPIL = { x: EYE.x + 8, y: EYE.y + 6, r: 26 }   // where the 'open' eye draws it
const GLANCE = 13

const K = IMAGE_SIZE / FACE_BOX.size
const CANVAS = 512 * K

const LAYER_STYLE = StyleSheet.absoluteFill
const Layer = ({ part, variant }) => <SvgXml xml={reggieLayer(part, variant)} width={CANVAS} height={CANVAS} />

export default function LaunchReveal({ ready, long = false, onShown, onUncover }) {
  const { C } = useTheme()
  const { width, height } = useWindowDimensions()
  const reduced = useReducedMotion()
  const [gone, setGone] = useState(false)

  const v = useRef(null)
  if (!v.current) {
    v.current = {
      lid: new Animated.Value(0), look: new Animated.Value(0), breath: new Animated.Value(0),
      dive: new Animated.Value(0), cover: new Animated.Value(1),
    }
  }
  const { lid, look, breath, dive, cover } = v.current

  // Asleep: only noticeable when loading is slow.
  useEffect(() => {
    if (ready || reduced) return
    const loop = Animated.loop(Animated.sequence([to(breath, 1, 1300), to(breath, 0, 1300)]))
    loop.start()
    return () => loop.stop()
  }, [ready, reduced])

  useEffect(() => {
    if (!ready) return
    const steps = reduced ? [] : [
      Animated.parallel([to(lid, 1, 120), to(breath, 0, 120)]),
      ...(long
        ? [Animated.delay(200), to(look, -1, 170), Animated.delay(240), to(look, 0, 170), Animated.delay(140),
          to(lid, 0, 70), to(lid, 1, 100), Animated.delay(140)]
        : [Animated.delay(90)]),
      to(dive, 1, long ? 380 : 280, Easing.in(Easing.cubic)),
    ]
    let fade
    const wake = Animated.sequence(steps)
    wake.start(({ finished }) => {
      if (!finished) return
      onUncover?.()
      fade = to(cover, 0, 140)
      fade.start(() => setGone(true))
    })
    return () => { wake.stop(); fade?.stop() }
  }, [ready])

  if (gone) return null

  // The pupil is a plain circle drawn at full size and shrunk into the eye, so
  // its edge stays sharp when it fills the screen.
  const pupilX = width / 2 + (PUPIL.x - FACE_BOX.x - FACE_BOX.size / 2) * K
  const pupilY = height / 2 + (PUPIL.y - FACE_BOX.y - FACE_BOX.size / 2) * K
  const reach = 2 * Math.hypot(Math.max(pupilX, width - pupilX), Math.max(pupilY, height - pupilY))
  const shift = look.interpolate({ inputRange: [-1, 1], outputRange: [-GLANCE * 1.6 * K, GLANCE * K] })
  const eyeOpen = lid.interpolate({ inputRange: [0, 1], outputRange: [0.06, 1] })
  const awake = lid.interpolate({ inputRange: [0, 0.25, 0.3], outputRange: [0, 0, 1], extrapolate: 'clamp' })
  const shut = lid.interpolate({ inputRange: [0, 0.25, 0.3], outputRange: [1, 1, 0], extrapolate: 'clamp' })

  return (
    <Animated.View
      testID="launch-reveal"
      style={[LAYER_STYLE, s.screen, { opacity: cover }]}
      onLayout={onShown}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={{
          position: 'absolute', width: CANVAS, height: CANVAS,
          left: width / 2 - (FACE_BOX.x + FACE_BOX.size / 2) * K,
          top: height / 2 - (FACE_BOX.y + FACE_BOX.size / 2) * K,
          transformOrigin: [PUPIL.x * K, PUPIL.y * K, 0],
          transform: [{ scale: Animated.add(
            breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }),
            dive.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }),
          ) }],
        }}
      >
        <View style={LAYER_STYLE}><Layer part="cap" /></View>
        <View style={LAYER_STYLE}><Layer part="nostril" /></View>
        <View style={LAYER_STYLE}><Layer part="mouth" variant="smile" /></View>
        <Animated.View style={[LAYER_STYLE, { opacity: shut }]}><Layer part="eyeClosed" variant="blink" /></Animated.View>
        <Animated.View style={[LAYER_STYLE, { opacity: awake, transformOrigin: [EYE.x * K, EYE.y * K, 0], transform: [{ scaleY: eyeOpen }] }]}>
          <Layer part="eyeWhite" variant="open" />
          <Animated.View style={[LAYER_STYLE, { transform: [{ translateX: shift }] }]}>
            <Layer part="pupil" variant="open" />
          </Animated.View>
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', left: pupilX - reach / 2, top: pupilY - reach / 2, width: reach, height: reach,
          borderRadius: reach / 2, backgroundColor: REGGIE_COLORS.ink, overflow: 'hidden',
          opacity: dive.interpolate({ inputRange: [0, 0.01], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ scale: dive.interpolate({ inputRange: [0, 1], outputRange: [(2 * PUPIL.r * K) / reach, 1] }) }],
        }}
      >
        <Animated.View
          style={[LAYER_STYLE, {
            backgroundColor: C.bg,
            opacity: dive.interpolate({ inputRange: [0.2, 0.9], outputRange: [0, 1], extrapolate: 'clamp' }),
          }]}
        />
      </Animated.View>
    </Animated.View>
  )
}

const to = (value, toValue, duration, easing = Easing.inOut(Easing.quad)) =>
  Animated.timing(value, { toValue, duration, easing, useNativeDriver: NATIVE_DRIVER })

const s = StyleSheet.create({
  screen: { backgroundColor: REGGIE_COLORS.body, overflow: 'hidden', zIndex: 2000, elevation: 2000 },
})
