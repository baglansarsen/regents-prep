import React, { useState } from 'react'
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import SignInButtons from '../components/SignInButtons'
import { useSaveProgress } from '../hooks/useSaveProgress'
import AnimatedReggie from '../motion/AnimatedReggie'
import PressableDuo from '../motion/PressableDuo'
import SpeechBubble from '../motion/SpeechBubble'
import { T } from '../styles/duo'
import { hapticSuccess } from '../utils/haptics'

/** A guest adds an account here and keeps everything they have done. */
export default function SaveProgressScreen({ navigation }) {
  const { C } = useTheme()
  const s = makeStyles(C)
  const save = useSaveProgress()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  async function saveWith(method, details) {
    await save(method, details)
    hapticSuccess()
    setSaved(true)
  }

  async function run(attempt) {
    setBusy(true)
    try { await attempt() } finally { setBusy(false) }
  }

  const saveWithEmail = () => run(async () => {
    try {
      await saveWith('email', { email: email.trim(), password })
    } catch (e) {
      Alert.alert('That didn’t work', e.message)
    }
  })

  const line = saved
    ? 'Saved. Log in on any phone, and your lessons, goal and streak will be there.'
    : 'Add an account, and your lessons, goal and streak stay yours if you change phones.'

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={navigation.goBack} disabled={busy} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={26} color={C.textMuted} />
          </TouchableOpacity>
          <View style={s.reggie}>
            <AnimatedReggie size={104} pose={saved ? 'celebrate' : 'idle'} saying={line} />
            <SpeechBubble text={line} tone={saved ? C.correct : undefined} style={{ flex: 1 }} />
          </View>

          {saved ? (
            <PressableDuo color={C.brand} darkColor={C.brandDark} onPress={navigation.goBack}>
              <Text style={[T.btn, { color: '#fff' }]}>Done</Text>
            </PressableDuo>
          ) : (
            <>
              <SignInButtons
                disabled={busy}
                run={run}
                onApple={() => saveWith('apple')}
                onGoogle={() => saveWith('google')}
              />
              <Text style={s.or}>or use email</Text>
              <TextInput
                style={s.input}
                placeholder="Email address"
                accessibilityLabel="Email address"
                placeholderTextColor={C.textDim}
                value={email}
                onChangeText={setEmail}
                autoComplete="email"
                textContentType="username"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextInput
                style={s.input}
                placeholder="Password"
                accessibilityLabel="Password"
                placeholderTextColor={C.textDim}
                value={password}
                onChangeText={setPassword}
                autoComplete="new-password"
                // Not "newPassword": see LoginScreen.
                textContentType="password"
                secureTextEntry
              />
              <PressableDuo color={C.brand} darkColor={C.brandDark} onPress={saveWithEmail} disabled={busy || !email.trim() || !password}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={[T.btn, { color: '#fff' }]}>Save my progress</Text>}
              </PressableDuo>
              <Text style={s.fine}>Other students see a made-up nickname, not your name.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function makeStyles(C) {
  return StyleSheet.create({
    safe:   { flex: 1, backgroundColor: C.bg },
    scroll: { paddingHorizontal: 20, paddingBottom: 32 },
    back:   { width: 44, height: 44, justifyContent: 'center', marginLeft: -8 },
    reggie: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: -8, marginBottom: 20 },
    or:     { ...T.small, color: C.textMuted, textAlign: 'center', marginVertical: 16 },
    input:  {
      ...T.body, color: C.text, backgroundColor: C.surface, borderWidth: 2, borderColor: C.border, borderRadius: 14,
      paddingVertical: 14, paddingHorizontal: 14, marginBottom: 12,
    },
    fine:   { ...T.small, color: C.textMuted, textAlign: 'center', marginTop: 14 },
  })
}
