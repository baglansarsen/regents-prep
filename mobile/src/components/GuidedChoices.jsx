import React from 'react'
import { StyleSheet, Text, TouchableOpacity } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import AnswerChoice from '../motion/AnswerChoice'
import { T } from '../styles/duo'
import { hapticSuccess, hapticTick } from '../utils/haptics'

/** Answer choices a student can keep trying until one is right. Not scored. */
export default function GuidedChoices({ choices, correct, picked, onPick }) {
  const { C } = useTheme()
  const solved = picked === correct

  function pick(i) {
    if (solved) return
    onPick(i)
    if (i === correct) hapticSuccess()
    else hapticTick()
  }

  return choices.map((choice, i) => {
    const isPicked = picked === i
    const right = isPicked && solved
    const wrong = isPicked && !solved
    return (
      <AnswerChoice key={choice} selected={isPicked} verdict={right ? 'correct' : wrong ? 'wrong' : null}>
        <TouchableOpacity
          onPress={() => pick(i)}
          disabled={solved}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={choice}
          accessibilityState={{ selected: isPicked, disabled: solved }}
          style={[
            s.choice,
            { borderColor: C.border },
            right && { borderColor: C.correct, backgroundColor: C.correctBg },
            wrong && { borderColor: C.wrong, backgroundColor: C.wrongBg },
          ]}
        >
          <Text style={[s.text, { color: C.text }]}>{choice}</Text>
        </TouchableOpacity>
      </AnswerChoice>
    )
  })
}

const s = StyleSheet.create({
  choice: { borderWidth: 2, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16, marginBottom: 10 },
  text:   { ...T.body, fontSize: 16 },
})
