import React, { useState, useRef } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert, Image, Animated,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../hooks/useAuth'
import { T, duoBtnOutline, cardShadow } from '../styles/duo'
import PressableDuo from '../motion/PressableDuo'
import SignInButtons from '../components/SignInButtons'


export default function LoginScreen({ navigation, route }) {
  const { C } = useTheme()
  const { signInWithEmail, signUpWithEmail, signInAsGuest } = useAuth()

  const [mode, setMode]         = useState(route?.params?.mode ?? 'login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [loading, setLoading]   = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const guestScale = useRef(new Animated.Value(1)).current

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.')
      return
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password)
      } else {
        if (!name.trim()) { Alert.alert('Missing name', 'Please enter your name.'); setLoading(false); return }
        await signUpWithEmail(email.trim(), password, name.trim())
        // No manual navigation here; AppNavigator will handle the transition based on user state
      }
    } catch (e) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleGuest() {
    setLoading(true)
    try { await signInAsGuest() }
    catch (e) { Alert.alert('Error', e.message) }
    finally { setLoading(false) }
  }

  async function runSignIn(attempt) {
    setLoading(true)
    try { await attempt() } finally { setLoading(false) }
  }

  const s = makeStyles(C)

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {navigation.canGoBack() && (
            <TouchableOpacity onPress={navigation.goBack} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
              <Ionicons name="chevron-back" size={26} color={C.textMuted} />
            </TouchableOpacity>
          )}

          {/* Hero */}
          <View style={s.hero}>
            <Image source={require('../../assets/icon.png')} style={s.logo} resizeMode="contain" />
            <Text style={[T.h1, { marginTop: 10, textAlign: 'center' }]}>
              <Text style={{ color: C.text }}>Regent</Text><Text style={{ color: '#FFC93C' }}>ify</Text>
            </Text>
            <Text style={[T.body, { color: C.textMuted, marginTop: 4, textAlign: 'center' }]}>
              Learn smarter. Score higher.
            </Text>
          </View>

          {/* Mode toggle */}
          <View style={[s.toggle, cardShadow(C.shadow)]} accessibilityRole="tablist">
            {['login', 'signup'].map((m) => (
              <TouchableOpacity
                accessibilityRole="tab"
                aria-selected={mode === m}
                key={m}
                style={[s.toggleBtn, mode === m && { backgroundColor: C.brand }]}
                onPress={() => setMode(m)}
              >
                <Text style={[T.body, { color: mode === m ? '#fff' : C.textMuted }]}>
                  {m === 'login' ? 'Log In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Form */}
          <View style={s.form}>
            {mode === 'signup' && (
              <View style={[s.inputWrap, focusedField === 'name' && { borderColor: C.brand }]}>
                <Ionicons name="person-outline" size={18} color={C.textMuted} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  placeholder="Your name"
                  accessibilityLabel="Your name"
                  autoComplete="name"
                  textContentType="name"
                  placeholderTextColor={C.textDim}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            )}
            {mode === 'signup' && (
              <Text style={[T.small, { color: C.textMuted }]}>
                Other students see a made-up nickname, not your name.
              </Text>
            )}
            <View style={[s.inputWrap, focusedField === 'email' && { borderColor: C.brand }]}>
              <Ionicons name="mail-outline" size={18} color={C.textMuted} style={s.inputIcon} />
              <TextInput
                style={s.input}
                placeholder="Email address"
                accessibilityLabel="Email address"
                autoComplete="email"
                // iOS pairs the keychain credential on the "username" field
                // (the account id here is the email); "emailAddress" only
                // suggests contact emails.
                textContentType="username"
                placeholderTextColor={C.textDim}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
              />
            </View>
            <View style={[s.inputWrap, focusedField === 'password' && { borderColor: C.brand }]}>
              <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} style={s.inputIcon} />
              <TextInput
                style={s.input}
                placeholder="Password"
                accessibilityLabel="Password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                // Not "newPassword": without a webcredentials Associated Domain
                // iOS would offer a generated Strong Password it can't autofill
                // later, locking students out of a password they never typed.
                textContentType="password"
                placeholderTextColor={C.textDim}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
              />
            </View>

            <PressableDuo
              color={C.brand}
              darkColor={C.brandDark}
              onPress={handleSubmit}
              disabled={loading}
              style={{ marginTop: 8, width: '100%' }}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={[T.btn, { color: '#fff' }]}>{mode === 'login' ? 'LOG IN' : 'CREATE ACCOUNT'}</Text>
              }
            </PressableDuo>
          </View>

          {/* Divider */}
          <View style={s.divider}>
            <View style={s.divLine} />
            <Text style={[T.label, { color: C.textMuted }]}>OR</Text>
            <View style={s.divLine} />
          </View>

          <SignInButtons disabled={loading} run={runSignIn} />

          <Animated.View style={{ transform: [{ scale: guestScale }], width: '100%' }}>
            <TouchableOpacity accessibilityRole="button"
              style={[duoBtnOutline(C.border), { marginTop: 10, width: '100%' }]}
              onPress={handleGuest}
              disabled={loading}
              onPressIn={() => {
                Animated.timing(guestScale, {
                  toValue: 0.96,
                  duration: 80,
                  useNativeDriver: true,
                }).start()
              }}
              onPressOut={() => {
                Animated.spring(guestScale, {
                  toValue: 1,
                  tension: 180,
                  friction: 12,
                  useNativeDriver: true,
                }).start()
              }}
            >
              <Text style={[T.btn, { color: C.textMuted }]}>CONTINUE AS GUEST</Text>
            </TouchableOpacity>
          </Animated.View>
          <Text style={[T.label, { color: C.textDim, textAlign: 'center', marginTop: 10, textTransform: 'none', letterSpacing: 0 }]}>
            Without an account, your progress stays on this phone only.
          </Text>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function makeStyles(C) {
  return StyleSheet.create({
    safe:       { flex: 1, backgroundColor: C.bg },
    scroll:     { flexGrow: 1, padding: 24, paddingTop: 16 },
    back:       { position: 'absolute', top: 8, left: 12, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
    hero:       { alignItems: 'center', marginBottom: 32, marginTop: 8 },
    logo:       { width: 100, height: 100, borderRadius: 22 },
    toggle:     { flexDirection: 'row', backgroundColor: C.surface2, borderRadius: 14, padding: 4, marginBottom: 24 },
    toggleBtn:  { flex: 1, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
    form:       { gap: 12 },
    inputWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14, borderWidth: 2, borderColor: C.border, paddingHorizontal: 14 },
    inputIcon:  { marginRight: 10 },
    input:      { flex: 1, paddingVertical: 14, color: C.text, fontFamily: 'Nunito_600SemiBold', fontSize: 15 },
    divider:    { flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 12 },
    divLine:    { flex: 1, height: 1.5, backgroundColor: C.border },
  })
}
