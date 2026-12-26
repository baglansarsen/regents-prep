import React, { useRef, useState, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Switch, Alert, Animated, Modal, FlatList, Platform, ScrollView,
} from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { useAuthContext } from '../../context/AuthContext'
import { useAuth } from '../../hooks/useAuth'
import { useSubject } from '../../context/SubjectContext'
import { PETS_ENABLED } from '../../config/features'
import { SUBJECTS, SUBJECT_META } from '../../content/subjects'
import { useDailyStreak } from '../../hooks/useDailyStreak'
import { useNotifications, formatTime } from '../../hooks/useNotifications'
import { auth, db } from '../../firebase'
import { signOut } from 'firebase/auth'
import { clearLocalUserData } from '../../utils/clearLocalUserData'
import { doc, getDoc } from 'firebase/firestore'
import { T, duoBtn, cardShadow } from '../../styles/duo'
import { useDoubleRP } from '../../context/DoubleRPContext'
import { useSubscription } from '../../context/SubscriptionContext'
import { useTour } from '../../context/TourContext'
import { usePreferences } from '../../context/PreferencesContext'
import { useSystemReducedMotion } from '../../motion/useReducedMotion'

// ── Time picker data — every 30 minutes from 6 AM to 11 PM ──────────────────────
const TIME_OPTIONS = Array.from({ length: 36 }, (_, i) => {
  const totalMinutes = 6 * 60 + i * 30   // starts at 6:00 AM
  const hour   = Math.floor(totalMinutes / 60)
  const minute = totalMinutes % 60
  return { hour, minute, label: formatTime(hour, minute) }
}).filter(({ hour }) => hour <= 23)

// The Settings panel of the combined Profile tab — account/preferences + actions.
// The identity header (avatar, level, streak) and the Progress dashboard live in
// the parent ProfileScreen / ProgressPanel, so this panel no longer renders them.
export default function SettingsPanel({ navigation }) {
  const { C, isDark, toggleTheme } = useTheme()
  const { soundEffects, setSoundEffects, reduceAnimations, setReduceAnimations, loaded: prefsLoaded } = usePreferences()
  // When the device's own Reduce Motion is on, animations are reduced no matter
  // what — show the switch on and locked so the screen never contradicts it.
  const systemReducedMotion = useSystemReducedMotion()
  const { user } = useAuthContext()
  const { deleteAccount } = useAuth()
  const uid = user?.uid

  const { streak } = useDailyStreak(uid)
  const { isActive: boostActive, timeLeft: boostTimeLeft } = useDoubleRP()
  const { isSubscribed, isConfigured } = useSubscription()
  const { start: startTour } = useTour()
  const { subject, setSubject } = useSubject()

  const [schoolName, setSchoolName] = useState(null)
  function loadSchool() {
    if (!uid || user?.isAnonymous) return
    getDoc(doc(db, 'users', uid, 'meta', 'school'))
      .then(snap => { if (snap.exists()) setSchoolName(snap.data().name) })
      .catch(() => {})
  }
  useEffect(() => { loadSchool() }, [uid])
  useEffect(() => navigation.addListener('focus', loadSchool), [navigation, uid])

  const {
    enabled: notifEnabled,
    toggle:  toggleNotif,
    setTime, formattedTime, loaded: notifLoaded,
    hour: notifHour, minute: notifMinute,
  } = useNotifications(streak)

  const [showTimePicker,    setShowTimePicker]    = useState(false)
  const [showSubjectPicker, setShowSubjectPicker] = useState(false)

  // Slide-up animation for the sheets
  const slideAnim        = useRef(new Animated.Value(400)).current
  const subjectSlideAnim = useRef(new Animated.Value(400)).current

  function openTimePicker() {
    setShowTimePicker(true)
    slideAnim.setValue(400)
    Animated.spring(slideAnim, { toValue: 0, tension: 120, friction: 10, useNativeDriver: true }).start()
  }
  function closeTimePicker() {
    Animated.timing(slideAnim, { toValue: 400, duration: 200, useNativeDriver: true }).start(
      () => setShowTimePicker(false)
    )
  }

  function openSubjectPicker() {
    setShowSubjectPicker(true)
    subjectSlideAnim.setValue(400)
    Animated.spring(subjectSlideAnim, { toValue: 0, tension: 120, friction: 10, useNativeDriver: true }).start()
  }
  function closeSubjectPicker() {
    Animated.timing(subjectSlideAnim, { toValue: 400, duration: 200, useNativeDriver: true }).start(
      () => setShowSubjectPicker(false)
    )
  }

  function handleSignOut() {
    const guest = !!user?.isAnonymous
    Alert.alert('Sign Out', guest ? 'You’re using a guest account. If you sign out, your progress is gone for good.' : 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      ...(guest ? [{ text: 'Save my progress', onPress: () => navigation.navigate('SaveProgress') }] : []),
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        // Wipe non-uid-scoped local caches first so the next account on this
        // device doesn't inherit this user's streak/RP/pet/lives/goal.
        try { await clearLocalUserData() } catch {}
        try { await signOut(auth) } catch (e) { Alert.alert('Error', e.message) }
      }},
    ])
  }

  async function performDelete(password) {
    try {
      // On success, onAuthStateChanged clears the user and the app routes to login.
      await deleteAccount({ password })
    } catch (e) {
      const msg =
        e?.code === 'auth/wrong-password' || e?.code === 'auth/invalid-credential'
          ? 'Incorrect password. Please try again.'
          : e?.code === 'auth/requires-recent-login'
          ? 'For your security, please sign out, sign back in, and try again.'
          : e?.code === 'DELETE_INCOMPLETE'
          ? 'We couldn’t remove all of your data (you may be offline). Your account is still intact — please check your connection and try again.'
          : (e?.message || 'Could not delete your account. Please try again.')
      Alert.alert('Delete Failed', msg)
    }
  }

  function handleDeleteAccount() {
    const providerId = user?.providerData?.[0]?.providerId
    Alert.alert(
      'Delete Account',
      'This permanently deletes your account and all your data — progress, streaks, friends, and pets. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Email/password users must re-enter their password to confirm.
            if (providerId === 'password' && Platform.OS === 'ios') {
              Alert.prompt(
                'Confirm Password',
                'Enter your password to permanently delete your account.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: (pw) => performDelete(pw) },
                ],
                'secure-text',
              )
            } else {
              // Google users re-authenticate via the Google sheet; guests delete directly.
              performDelete()
            }
          },
        },
      ],
    )
  }

  async function handleToggleNotif() {
    if (!notifEnabled) {
      const ok = await toggleNotif()
      if (ok === false) {
        Alert.alert(
          'Notifications Blocked',
          'Go to Settings → Notifications → Regents Prep and enable notifications.',
        )
      }
    } else {
      toggleNotif()
    }
  }

  const s = makeStyles(C)

  return (
    <>
      {/* ── Regents Exam Selection ── */}
      <TouchableOpacity
        style={[s.rowCard, cardShadow(C.shadow)]}
        onPress={openSubjectPicker}
        activeOpacity={0.85}
      >
        <View style={s.rowLeft}>
          <Text style={{ fontSize: 28 }}>{SUBJECT_META[subject]?.icon ?? '📚'}</Text>
          <View style={{ marginLeft: 12 }}>
            <Text style={[T.h3, { color: C.text }]}>My Regents Exam</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
              {SUBJECT_META[subject]?.name ?? 'Select subject'}
            </Text>
          </View>
        </View>
        <Text style={[T.body, { color: C.textMuted }]}>›</Text>
      </TouchableOpacity>

      {/* ── School ── */}
      {!user?.isAnonymous && (
        <TouchableOpacity
          style={[s.rowCard, cardShadow(C.shadow)]}
          onPress={() => navigation.navigate('SchoolChange')}
          activeOpacity={0.85}
        >
          <View style={s.rowLeft}>
            <Text style={{ fontSize: 28 }}>🏫</Text>
            <View style={{ marginLeft: 12 }}>
              <Text style={[T.h3, { color: C.text }]}>My School</Text>
              <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
                {schoolName ?? 'Not set — tap to choose'}
              </Text>
            </View>
          </View>
          <Text style={[T.body, { color: C.textMuted }]}>›</Text>
        </TouchableOpacity>
      )}

      {/* ── RP Shop ── */}
      <TouchableOpacity
        style={[s.rowCard, cardShadow(C.shadow)]}
        onPress={() => navigation.navigate('Shop')}
        activeOpacity={0.85}
      >
        <View style={s.rowLeft}>
          <Text style={{ fontSize: 28 }}>🛒</Text>
          <View style={{ marginLeft: 12 }}>
            <Text style={[T.h3, { color: C.text }]}>RP Shop</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>Freeze, energy, boosts</Text>
          </View>
        </View>
        <View style={s.rowRight}>
          {boostActive && (
            <View style={s.boostPill}>
              <Text style={[T.label, { color: '#F59E0B', textTransform: 'none', letterSpacing: 0 }]}>
                ⚡ {Math.floor(boostTimeLeft / 60)}:{String(boostTimeLeft % 60).padStart(2, '0')}
              </Text>
            </View>
          )}
          <Text style={[T.body, { color: C.textMuted }]}>›</Text>
        </View>
      </TouchableOpacity>

      {/* ── Go Premium & Support — plans + tip jar live on one screen.
           Hidden until RevenueCat is configured (web/Expo Go/placeholder). ── */}
      {(isConfigured || isSubscribed) && (
        <TouchableOpacity
          style={[s.rowCard, cardShadow(C.shadow), { borderColor: isSubscribed ? '#9333EA55' : C.border }]}
          onPress={() => navigation.navigate('Support')}
          activeOpacity={0.85}
        >
          <View style={s.rowLeft}>
            <Text style={{ fontSize: 28 }}>{isSubscribed ? '💜' : '⭐'}</Text>
            <View style={{ marginLeft: 12 }}>
              <Text style={[T.h3, { color: C.text }]}>{isSubscribed ? 'Premium Active' : 'Go Premium'}</Text>
              <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
                {isSubscribed
                  ? 'Unlimited energy · tip the dev anytime'
                  : 'No ads + unlimited energy · support the app'}
              </Text>
            </View>
          </View>
          <View style={s.rowRight}>
            {isSubscribed && (
              <View style={[s.boostPill, { backgroundColor: '#F3E8FF', borderColor: '#9333EA55' }]}>
                <Text style={[T.label, { color: '#9333EA', textTransform: 'none', letterSpacing: 0 }]}>
                  ♾️ Active
                </Text>
              </View>
            )}
            <Text style={[T.body, { color: C.textMuted }]}>›</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* ── Pet Personality Quiz (hidden while pets are disabled) ── */}
      {PETS_ENABLED && (
        <TouchableOpacity
          style={[s.rowCard, cardShadow(C.shadow)]}
          onPress={() => navigation.navigate('PetPersonalityQuiz')}
          activeOpacity={0.85}
        >
          <View style={s.rowLeft}>
            <Text style={{ fontSize: 28 }}>🐾</Text>
            <View style={{ marginLeft: 12 }}>
              <Text style={[T.h3, { color: C.text }]}>Find Your Pet</Text>
              <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
                Discover which pet matches your personality
              </Text>
            </View>
          </View>
          <Text style={[T.body, { color: C.textMuted }]}>›</Text>
        </TouchableOpacity>
      )}

      {/* ── How it works — replay the guided spotlight tour ── */}
      <TouchableOpacity
        style={[s.rowCard, cardShadow(C.shadow)]}
        onPress={() => startTour({ replay: true })}
        activeOpacity={0.85}
      >
        <View style={s.rowLeft}>
          <Text style={{ fontSize: 28 }}>💡</Text>
          <View style={{ marginLeft: 12 }}>
            <Text style={[T.h3, { color: C.text }]}>How It Works</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
              Replay the guided tour
            </Text>
          </View>
        </View>
        <Text style={[T.body, { color: C.textMuted }]}>›</Text>
      </TouchableOpacity>

      {/* ── Notifications ── */}
      <Text style={[T.label, { color: C.textMuted, marginHorizontal: 16, marginBottom: 8 }]}>Notifications</Text>
      <View style={[s.settingsCard, cardShadow(C.shadow)]}>

        {/* Enable toggle */}
        <View style={s.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[T.body, { color: C.text }]}>Daily Reminder</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
              {notifEnabled
                ? `🔔 Reminds you at ${formattedTime}`
                : 'Turn on to protect your streak'}
            </Text>
          </View>
          <Switch
            value={notifEnabled}
            onValueChange={handleToggleNotif}
            trackColor={{ false: C.surface2, true: C.brand }}
            thumbColor="#fff"
            disabled={!notifLoaded}
          />
        </View>

        {/* Reminder time — only visible when enabled */}
        {notifEnabled && (
          <TouchableOpacity
            style={[s.settingRow, { borderTopWidth: 1, borderTopColor: C.border }]}
            onPress={openTimePicker}
            activeOpacity={0.75}
          >
            <View style={{ flex: 1 }}>
              <Text style={[T.body, { color: C.text }]}>Reminder Time</Text>
              <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
                {streak > 0
                  ? `"Don't break your 🔥 ${streak}-day streak!"`
                  : '"Ready to start a streak? Study today! 📚"'}
              </Text>
            </View>
            <View style={[s.timeBadge, { backgroundColor: C.brandBg, borderColor: C.brand + '60' }]}>
              <Text style={[T.body, { color: C.brand }]}>{formattedTime}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Settings ── */}
      <Text style={[T.label, { color: C.textMuted, marginHorizontal: 16, marginBottom: 8 }]}>Settings</Text>
      <View style={[s.settingsCard, cardShadow(C.shadow)]}>
        <View style={s.settingRow}>
          <View>
            <Text style={[T.body, { color: C.text }]}>Dark Mode</Text>
            <Text style={[T.small, { color: C.textMuted }]}>{isDark ? 'On' : 'Off'}</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: C.surface2, true: C.brand }}
            thumbColor="#fff"
          />
        </View>

        {/* Sound effects — correct/wrong quiz sounds */}
        <View style={[s.settingRow, { borderTopWidth: 1, borderTopColor: C.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[T.body, { color: C.text }]}>Sound Effects</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
              {soundEffects ? 'Sounds for right and wrong answers' : 'Off — quizzes are silent'}
            </Text>
          </View>
          <Switch
            value={soundEffects}
            onValueChange={setSoundEffects}
            trackColor={{ false: C.surface2, true: C.brand }}
            thumbColor="#fff"
            disabled={!prefsLoaded}
            accessibilityLabel="Sound effects"
          />
        </View>

        {/* Reduce animations — in-app Reduce Motion */}
        <View style={[s.settingRow, { borderTopWidth: 1, borderTopColor: C.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[T.body, { color: C.text }]}>Reduce Animations</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
              {systemReducedMotion
                ? "On because your device's Reduce Motion is on"
                : reduceAnimations
                  ? 'Calmer: fades instead of motion'
                  : 'Celebrations, confetti and bouncy feedback'}
            </Text>
          </View>
          <Switch
            value={systemReducedMotion || reduceAnimations}
            onValueChange={setReduceAnimations}
            trackColor={{ false: C.surface2, true: C.brand }}
            thumbColor="#fff"
            disabled={!prefsLoaded || systemReducedMotion}
            accessibilityLabel="Reduce animations"
          />
        </View>
      </View>

      {/* ── Account ── */}
      <Text style={[T.label, { color: C.textMuted, marginHorizontal: 16, marginBottom: 8, marginTop: 4 }]}>Account</Text>
      <View style={[s.settingsCard, cardShadow(C.shadow)]}>
        <View style={s.settingRow}>
          <Text style={[T.body, { color: C.text }]}>Email</Text>
          <Text style={[T.small, { color: C.textMuted }]}>{user?.isAnonymous ? 'Guest' : user?.email ?? user?.providerData?.[0]?.email ?? 'Not shared'}</Text>
        </View>
        <View style={[s.settingRow, { borderTopWidth: 1, borderTopColor: C.border }]}>
          <Text style={[T.body, { color: C.text }]}>Type</Text>
          <Text style={[T.small, { color: C.textMuted }]}>{user?.isAnonymous ? 'Guest' : 'Full account'}</Text>
        </View>
      </View>

      {/* ── Sign out ── */}
      <View style={{ marginHorizontal: 16, marginTop: 8, marginBottom: 4 }}>
        <TouchableOpacity style={duoBtn(C.wrongBg, C.wrong + '80')} onPress={handleSignOut}>
          <Text style={[T.btn, { color: C.wrong }]}>SIGN OUT</Text>
        </TouchableOpacity>
      </View>

      {/* ── Delete account (App Store Guideline 5.1.1(v)) ── */}
      <TouchableOpacity onPress={handleDeleteAccount} style={{ marginTop: 12, alignItems: 'center', paddingVertical: 8 }}>
        <Text style={[T.label, { color: C.textDim, textTransform: 'none', letterSpacing: 0, textDecorationLine: 'underline' }]}>
          Delete Account
        </Text>
      </TouchableOpacity>

      <Text style={[T.label, { color: C.textDim, textAlign: 'center', marginTop: 12, textTransform: 'none', letterSpacing: 0 }]}>
        Regents Prep · v1.0.0
      </Text>

      {/* ── Subject Picker Modal ── */}
      <Modal
        visible={showSubjectPicker}
        transparent
        animationType="none"
        onRequestClose={closeSubjectPicker}
      >
        <TouchableOpacity style={s.backdrop} activeOpacity={1} onPress={closeSubjectPicker} />
        <Animated.View style={[s.sheet, { transform: [{ translateY: subjectSlideAnim }] }]}>
          <View style={[s.handle, { backgroundColor: C.border }]} />
          <Text style={[T.h3, { color: C.text, textAlign: 'center', marginBottom: 16 }]}>
            My Regents Exam
          </Text>
          <ScrollView style={{ flexShrink: 1 }} showsVerticalScrollIndicator={false}>
            {Object.values(SUBJECTS).map((subId) => {
              const { id, name, icon, color } = SUBJECT_META[subId]
              const active = subject === id
              return (
                <TouchableOpacity
                  key={id}
                  style={[s.subjectRow, { borderColor: active ? color : C.border, backgroundColor: active ? color + '15' : C.surface }]}
                  onPress={() => { setSubject(id); closeSubjectPicker() }}
                  activeOpacity={0.75}
                >
                  <Text style={{ fontSize: 24 }}>{icon}</Text>
                  <Text style={[T.body, { color: active ? color : C.text, flex: 1, marginLeft: 12, fontWeight: active ? '700' : '400' }]}>{name}</Text>
                  {active && <Text style={{ color, fontSize: 16, fontWeight: '800' }}>✓</Text>}
                </TouchableOpacity>
              )
            })}
          </ScrollView>
          <View style={{ height: 24 }} />
        </Animated.View>
      </Modal>

      {/* ── Time Picker Modal ── */}
      <Modal
        visible={showTimePicker}
        transparent
        animationType="none"
        onRequestClose={closeTimePicker}
      >
        <TouchableOpacity style={s.backdrop} activeOpacity={1} onPress={closeTimePicker} />
        <Animated.View style={[s.sheet, { transform: [{ translateY: slideAnim }] }]}>
          <View style={[s.handle, { backgroundColor: C.border }]} />

          <Text style={[T.h3, { color: C.text, textAlign: 'center', marginBottom: 4 }]}>
            Choose Reminder Time
          </Text>
          <Text style={[T.small, { color: C.textMuted, textAlign: 'center', marginBottom: 16 }]}>
            We'll remind you daily with your current streak count.
          </Text>

          <FlatList
            data={TIME_OPTIONS}
            keyExtractor={(item) => `${item.hour}:${item.minute}`}
            numColumns={3}
            columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
            contentContainerStyle={{ paddingHorizontal: 4 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isSelected = item.hour === notifHour && item.minute === notifMinute
              return (
                <TimeOption
                  item={item}
                  isSelected={isSelected}
                  onSelect={async (h, m) => {
                    await setTime(h, m)
                    closeTimePicker()
                  }}
                  C={C}
                  s={s}
                />
              )
            }}
          />

          <View style={{ height: 24 }} />
        </Animated.View>
      </Modal>
    </>
  )
}

// Extracted to avoid closure-in-renderItem pattern
function TimeOption({ item, isSelected, onSelect, C, s }) {
  return (
    <TouchableOpacity
      style={[
        s.timeOption,
        { backgroundColor: isSelected ? C.brandBg : C.surface, borderColor: isSelected ? C.brand : C.border },
      ]}
      onPress={() => onSelect(item.hour, item.minute)}
      activeOpacity={0.7}
    >
      <Text style={[T.body, { color: isSelected ? C.brand : C.text, textAlign: 'center', fontWeight: isSelected ? '700' : '400' }]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  )
}

function makeStyles(C) {
  return StyleSheet.create({
    subjectRow:  { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 8 },

    rowCard: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      marginHorizontal: 16, marginBottom: 16,
      backgroundColor: C.surface, borderRadius: 18, padding: 16,
      borderWidth: 1, borderColor: C.border,
    },
    rowLeft:  { flexDirection: 'row', alignItems: 'center' },
    rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    boostPill: {
      backgroundColor: '#FEF3C7', borderRadius: 10,
      paddingHorizontal: 8, paddingVertical: 4,
      borderWidth: 1, borderColor: '#F59E0B55',
    },

    settingsCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
    settingRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },

    timeBadge: {
      borderRadius: 12, borderWidth: 1,
      paddingHorizontal: 12, paddingVertical: 6,
    },

    backdrop:  { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
    sheet: {
      position: 'absolute', bottom: 0, left: 0, right: 0,
      backgroundColor: C.bg,
      borderTopLeftRadius: 24, borderTopRightRadius: 24,
      borderTopWidth: 1, borderColor: C.border,
      paddingTop: 12, paddingHorizontal: 16,
      maxHeight: '70%',
    },
    handle:    { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
    timeOption: {
      flex: 1, borderRadius: 12, paddingVertical: 12,
      alignItems: 'center', borderWidth: 1.5,
    },
  })
}
