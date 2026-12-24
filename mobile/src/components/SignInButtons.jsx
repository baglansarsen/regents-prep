import React, { useEffect, useState } from 'react'
import { Alert, Platform, StyleSheet, Text } from 'react-native'
import * as AppleAuthentication from 'expo-apple-authentication'
import { useAuth } from '../hooks/useAuth'
import PressScale from '../motion/PressScale'
import { T } from '../styles/duo'

/**
 * Sign in with Apple (iOS 13+) and Google. `run` wraps the attempt, so the
 * screen can disable itself while one is under way. `onApple` and `onGoogle`
 * replace signing in, e.g. to attach the account to a guest instead.
 */
export default function SignInButtons({ disabled, run, onApple, onGoogle }) {
  const { signInWithApple, signInWithGoogle } = useAuth()
  const [appleAvailable, setAppleAvailable] = useState(false)

  useEffect(() => {
    let mounted = true
    AppleAuthentication.isAvailableAsync()
      .then((ok) => { if (mounted) setAppleAvailable(ok) })
      .catch(() => {})
    return () => { mounted = false }
  }, [])

  const attempt = (signIn) => () => run(async () => {
    try {
      await signIn()
    } catch (e) {
      // Closing the Apple sheet isn't an error. expo-apple-authentication 7.x rejects
      // with ERR_REQUEST_CANCELED; older/native variants use ERR_CANCELED.
      if (e.code !== 'ERR_REQUEST_CANCELED' && e.code !== 'ERR_CANCELED') Alert.alert('Sign in failed', e.message)
    }
  })

  return (
    <>
      {/* Next to Google, and as prominent: required by App Store Guideline 4.8. */}
      {appleAvailable && Platform.OS === 'ios' && (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE}
          cornerRadius={14}
          style={s.apple}
          onPress={attempt(onApple ?? signInWithApple)}
        />
      )}
      <PressScale onPress={attempt(onGoogle ?? signInWithGoogle)} disabled={disabled} style={s.google} accessibilityLabel="Continue with Google">
        <Text style={s.googleG}>G</Text>
        <Text style={[T.btn, { color: '#3c4043', fontSize: 14 }]}>CONTINUE WITH GOOGLE</Text>
      </PressScale>
    </>
  )
}

const s = StyleSheet.create({
  apple:   { width: '100%', height: 52, marginBottom: 10 },
  google:  {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%',
    backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14, borderWidth: 1.5, borderColor: '#dadce0',
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4', width: 20, textAlign: 'center' },
})
