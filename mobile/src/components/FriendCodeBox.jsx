import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { T, duoBtn } from '../styles/duo'

/**
 * Where a friend's quiz code goes. `onOpen(text)` opens the quiz, or returns a
 * message saying why it couldn't.
 */
export default function FriendCodeBox({ onOpen }) {
  const { C } = useTheme()
  const [text, setText] = useState('')
  const [error, setError] = useState(null)

  function open() {
    if (!text.trim()) return
    const problem = onOpen(text)
    setError(problem)
    if (problem) return
    Keyboard.dismiss()
    setText('')
  }

  return (
    <View style={s.box}>
      <Text style={[T.h3, { color: C.text }]}>Got a quiz code from a friend?</Text>
      <View style={s.row}>
        <TextInput
          style={[s.input, { color: C.text, backgroundColor: C.surface, borderColor: error ? C.wrong : C.border }]}
          value={text}
          onChangeText={(t) => { setText(t); setError(null) }}
          onSubmitEditing={open}
          placeholder="ABC-123"
          placeholderTextColor={C.textDim}
          accessibilityLabel="Quiz code"
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          returnKeyType="go"
          maxLength={12}
        />
        <TouchableOpacity
          style={duoBtn(C.brand, C.brandDark, { paddingVertical: 11 })}
          onPress={open}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Open quiz"
        >
          <Text style={[T.btn, { color: '#fff' }]}>Open</Text>
        </TouchableOpacity>
      </View>
      {!!error && <Text style={[T.small, { color: C.wrong }]} accessibilityRole="alert">{error}</Text>}
    </View>
  )
}

const s = StyleSheet.create({
  box:   { gap: 10, marginBottom: 22 },
  row:   { flexDirection: 'row', gap: 10 },
  input: { flex: 1, minWidth: 0, borderWidth: 2, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, fontFamily: 'Fredoka_600SemiBold', fontSize: 18, letterSpacing: 2 },
})
