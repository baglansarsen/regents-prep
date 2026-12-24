import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { T, duoBtn, duoBtnOutline } from '../styles/duo'

/**
 * The two ways to share a card. A picture suits stories and posts; a link can be
 * tapped in a message, which a picture's QR code can't.
 */
export default function ShareActions({ sharing, onPicture, onLink, onClose }) {
  const { C } = useTheme()
  return (
    <View style={s.wrap}>
      <View style={s.row}>
        <TouchableOpacity
          style={duoBtnOutline(C.border, { flex: 1, paddingHorizontal: 8 })}
          onPress={onLink}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={[T.btn, { color: C.text }]}>Send link</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={duoBtn(C.brand, C.brandDark, { flex: 1.2, paddingHorizontal: 8, opacity: sharing ? 0.6 : 1 })}
          onPress={onPicture}
          disabled={sharing}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={[T.btn, { color: '#fff' }]}>{sharing ? 'Sharing…' : 'Share picture'}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={onClose} accessibilityRole="button" hitSlop={{ top: 6, bottom: 10, left: 30, right: 30 }}>
        <Text style={[T.small, { color: C.textMuted, fontSize: 15 }]}>Close</Text>
      </TouchableOpacity>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { alignSelf: 'stretch', alignItems: 'center', gap: 14, marginTop: 18 },
  row:  { flexDirection: 'row', gap: 12, alignSelf: 'stretch' },
})
