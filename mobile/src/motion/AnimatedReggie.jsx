import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import ReggieMascot from '../components/ReggieMascot'
import ReggieRig from './ReggieRig'
import { NATIVE_DRIVER } from './tokens'
import { useReducedMotion } from './useReducedMotion'
import { hapticTick } from '../utils/haptics'

/**
 * Reggie, alive — a drop-in for <ReggieMascot>. He acts out each pose as he
 * takes it, breathes, blinks and fidgets, and answers taps when `onPress` is
 * given: onPress('poke'), or onPress('dizzy') after a run of quick taps.
 *
 * breathe=false keeps him still while a student reads; he blinks and reacts.
 * `look` and `saying`: see ReggieRig.
 *
 * Reduce Motion: a still drawing that cross-fades between poses. Taps still
 * reach onPress.
 */
export default function AnimatedReggie({
  pose = 'idle', size = 120, breathe = true, look, saying, onPress, accessibilityLabel = 'Reggie', accessibilityHint, style,
}) {
  const reduced = useReducedMotion()
  const rig = useRef(null)

  const reggie = reduced
    ? <StillReggie pose={pose} size={size} />
    : <ReggieRig ref={rig} pose={pose} size={size} lively={breathe} look={look} saying={saying} />

  if (!onPress) return <View style={[{ width: size, height: size }, style]}>{reggie}</View>
  return (
    <Pressable
      onPress={() => { hapticTick(); onPress(rig.current?.poke() ?? 'poke') }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      hitSlop={size < 44 ? (44 - size) / 2 : 0}
      style={[{ width: size, height: size }, style]}
    >
      {reggie}
    </Pressable>
  )
}

function StillReggie({ pose, size }) {
  const fade = useRef(new Animated.Value(1)).current
  const lastPose = useRef(pose)
  const [prevPose, setPrevPose] = useState(null)

  useEffect(() => {
    if (lastPose.current === pose) return
    setPrevPose(lastPose.current)
    lastPose.current = pose
    fade.setValue(0)
    const a = Animated.timing(fade, { toValue: 1, duration: 120, useNativeDriver: NATIVE_DRIVER })
    a.start(() => setPrevPose(null))
    return () => a.stop()
  }, [pose])

  return (
    <>
      {prevPose && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
          <ReggieMascot pose={prevPose} size={size} />
        </Animated.View>
      )}
      <Animated.View style={{ opacity: fade }}>
        <ReggieMascot pose={pose} size={size} />
      </Animated.View>
    </>
  )
}

/**
 * const [pose, react] = useReggieReaction('idle')
 * react('encourage')          // shows for 1.6s, then back to 'idle'
 * react('oops', 2400)
 */
export function useReggieReaction(basePose = 'idle') {
  const [pose, setPose] = useState(basePose)
  const timer = useRef(null)
  useEffect(() => { setPose(basePose) }, [basePose])
  useEffect(() => () => clearTimeout(timer.current), [])
  const react = useCallback((next, ms = 1600) => {
    clearTimeout(timer.current)
    setPose(next)
    timer.current = setTimeout(() => setPose(basePose), ms)
  }, [basePose])
  return [pose, react]
}
