import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import AnimatedReggie from '../motion/AnimatedReggie'
import SpeechBubble from '../motion/SpeechBubble'
import { DIZZY_LINE } from '../utils/reggieLines'

const SIZE = 92
const BUBBLE_W = 172   // fits beside the node on a 320pt-wide phone

/** How long a line stays up: time to read it. */
export const readingMs = (text) => Math.max(2600, text.length * 70)

/**
 * Reggie on the learning path, beside the current lesson and facing it. A tap
 * gets the next of `lines`. Positioned inside the node's wrapper; `side` is the
 * side of the node with the free space.
 */
export default function PathReggie({ side, nodeSize, lines }) {
  const [line, setLine] = useState(null)
  const next = useRef(0)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  function onPress(kind) {
    const text = kind === 'dizzy' ? DIZZY_LINE : lines[next.current++ % lines.length]
    setLine(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLine(null), readingMs(text))
  }

  return (
    <View style={[s.spot, { [side === 'right' ? 'left' : 'right']: nodeSize + 14 }]} pointerEvents="box-none">
      {line && (
        <View style={s.bubble} pointerEvents="none">
          <SpeechBubble text={line} tail="bottom" />
        </View>
      )}
      <AnimatedReggie
        size={SIZE}
        look={{ x: side === 'right' ? -1 : 1, y: 0 }}
        saying={line}
        onPress={onPress}
        accessibilityHint="Says what to do next"
      />
    </View>
  )
}

const s = StyleSheet.create({
  spot:   { position: 'absolute', top: 0, width: SIZE, zIndex: 3, elevation: 3 },
  bubble: { position: 'absolute', bottom: SIZE - 2, left: (SIZE - BUBBLE_W) / 2, width: BUBBLE_W },
})
