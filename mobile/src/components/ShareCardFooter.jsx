import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { T } from '../styles/duo'
import AppStoreQR from './AppStoreQR'

/**
 * Bottom of every share card: what a friend does next. The QR code opens the
 * App Store; `code` (utils/shareCode.js) opens the same quiz once they have it.
 */
export default function ShareCardFooter({ line, code }) {
  return (
    <View style={s.footer}>
      <View style={s.text}>
        <Text style={[T.h3, { color: '#F8FAFC', fontSize: 15 }]}>{line}</Text>
        {code ? (
          <>
            <Text style={[T.small, s.muted]}>Try the same quiz. Scan, then enter this code under Exams:</Text>
            <Text style={s.code}>{code}</Text>
          </>
        ) : (
          <Text style={[T.small, s.muted]}>Scan to get Regentify, NY Regents prep for iPhone and iPad.</Text>
        )}
      </View>
      <AppStoreQR size={92} />
    </View>
  )
}

const s = StyleSheet.create({
  footer: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 16,
    marginTop: 4,
  },
  text:  { flex: 1, gap: 4 },
  muted: { color: '#94A3B8', lineHeight: 18 },
  code:  { fontFamily: 'Fredoka_700Bold', fontSize: 24, letterSpacing: 2, color: '#1FC36B' },
})
