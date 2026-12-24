import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { T } from '../styles/duo'
import { NATIVE_DRIVER, SPRING } from './tokens'
import { useReducedMotion } from './useReducedMotion'

/**
 * What Reggie is saying. Pops from the side he stands on each time the text
 * changes. `tail`: 'left' (Reggie is to the left) or 'bottom' (he is below).
 */
export default function SpeechBubble({ text, tail = 'left', tone, style }) {
  const { C } = useTheme()
  const reduced = useReducedMotion()
  const pop = useRef(new Animated.Value(1)).current
  const border = tone ?? C.border

  useEffect(() => {
    if (reduced) { pop.setValue(1); return }
    pop.setValue(0)
    const a = Animated.spring(pop, { toValue: 1, ...SPRING.bouncy, useNativeDriver: NATIVE_DRIVER })
    a.start()
    return () => a.stop()
  }, [text, reduced])

  return (
    <Animated.View
      style={[
        s.bubble,
        { backgroundColor: C.surface, borderColor: border, transformOrigin: tail === 'left' ? 'left bottom' : 'bottom' },
        style,
        { transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] },
      ]}
    >
      <Text style={[T.body, { color: C.text }]} accessibilityLiveRegion="polite">{text}</Text>
      <View style={[s.tail, tail === 'left' ? s.tailLeft : s.tailBottom, { backgroundColor: C.surface, borderColor: border }]} />
    </Animated.View>
  )
}

const s = StyleSheet.create({
  bubble: { borderWidth: 2, borderRadius: 16, paddingVertical: 11, paddingHorizontal: 14 },
  tail: { position: 'absolute', width: 12, height: 12, transform: [{ rotate: '45deg' }] },
  tailLeft: { left: -7, bottom: 24, borderLeftWidth: 2, borderBottomWidth: 2 },
  tailBottom: { bottom: -7, alignSelf: 'center', borderRightWidth: 2, borderBottomWidth: 2 },
})
