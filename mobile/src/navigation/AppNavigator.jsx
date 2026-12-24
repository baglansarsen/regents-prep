import React, { useEffect, useState } from 'react'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useReadableContentStyle } from '../hooks/useLayout'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuthContext } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useSetupGate } from '../hooks/useSetupGate'
import { PETS_ENABLED } from '../config/features'

// expo-system-ui is a native module: guard it so Expo Go / tests never crash.
let SystemUI = null
try { SystemUI = require('expo-system-ui') } catch { SystemUI = null }

import LoginScreen              from '../screens/LoginScreen'
import SetupScreen              from '../screens/SetupScreen'
import PetPickerScreen, { petChosenKey } from '../screens/PetPickerScreen'
import TabNavigator             from './TabNavigator'
import FriendsStack             from './FriendsStack'
import FocusStack               from './FocusStack'
import ExamScreen               from '../screens/ExamScreen'
import ExamResultsScreen        from '../screens/ExamResultsScreen'
import PetShopScreen            from '../screens/PetShopScreen'
import PetScreen                from '../screens/PetScreen'
import PetEvolutionScreen       from '../screens/PetEvolutionScreen'

const Stack = createNativeStackNavigator()

/** onReady: called once, when the first screen (not the spinner) is rendered. */
export default function AppNavigator({ onReady }) {
  const { user, loading } = useAuthContext()
  const { C, isDark, themeChosen } = useTheme()
  const readableStyle = useReadableContentStyle()

  // On wide windows (Duo unfolded in landscape, iPad) screens are narrowed to a
  // centred column; paint the root view with the theme background so the
  // gutters match instead of showing the bare white root view.
  useEffect(() => {
    SystemUI?.setBackgroundColorAsync?.(C.bg)?.catch?.(() => {})
  }, [C.bg])

  const { loading: setupLoading, needsSetup, knownDevice, completeSetup } = useSetupGate(user)

  // null = still checking, true/false = resolved
  const [petChosen, setPetChosen] = useState(null)

  useEffect(() => {
    if (!user) { setPetChosen(null); return }
    if (!PETS_ENABLED || user.isAnonymous) { setPetChosen(true); return }
    async function checkPet() {
      try {
        let done = !!(await AsyncStorage.getItem(petChosenKey(user.uid)))
        if (!done) {
          // New phone or reinstall: fall back to the account, and remember it here
          done = (await getDoc(doc(db, 'users', user.uid, 'meta', 'pet'))).exists()
          if (done) AsyncStorage.setItem(petChosenKey(user.uid), '1').catch(() => {})
        }
        setPetChosen(done)
      } catch {
        setPetChosen(false)
      }
    }
    checkPet()
  }, [user])

  const isLoading =
    (loading && !user) ||
    themeChosen === null ||
    setupLoading ||
    (!!user && petChosen === null)

  const [forceLoad, setForceLoad] = useState(false)

  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => setForceLoad(true), 6000)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  const showApp = !isLoading || forceLoad
  useEffect(() => { if (showApp) onReady?.() }, [showApp])

  if (!showApp) {
    return (
      <View style={[s.loader, { backgroundColor: C.bg }]}>
        <ActivityIndicator size="large" color={C.brand} />
      </View>
    )
  }

  const login = <Stack.Screen key="login" name="Login" component={LoginScreen} />
  const setup = <Stack.Screen key="setup" name="Setup" component={SetupScreen} />

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary:      C.brand,
          background:   C.bg,
          card:         C.surface,
          text:         C.text,
          border:       C.border,
          notification: C.brand,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade', contentStyle: readableStyle }}>

        {!user ? (
          // The first screen listed is the one that opens.
          knownDevice ? [login, setup] : [setup, login]

        ) : (PETS_ENABLED && !petChosen) ? (
          <Stack.Screen name="PetPicker" options={{ animation: 'slide_from_bottom' }}>
            {(props) => <PetPickerScreen {...props} onComplete={() => setPetChosen(true)} />}
          </Stack.Screen>

        ) : needsSetup ? (
          <Stack.Screen name="FinishSetup">
            {() => <SetupScreen signedIn onComplete={completeSetup} />}
          </Stack.Screen>

        ) : (
          <>
            {/* Tabs stay full-width: the tab stacks constrain their own content,
                and TourHost/celebration overlays need window-sized coords. */}
            <Stack.Screen name="Main" component={TabNavigator} options={{ contentStyle: undefined }} />
            <Stack.Screen name="Exam" component={ExamScreen}
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="ExamResults" component={ExamResultsScreen}
              options={{ presentation: 'fullScreenModal', animation: 'none' }} />
            {PETS_ENABLED && (
              <>
                <Stack.Screen name="PetShop" component={PetShopScreen}
                  options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
                <Stack.Screen name="Pet" component={PetScreen}
                  options={{ presentation: 'card', animation: 'slide_from_right' }} />
                <Stack.Screen name="PetEvolution" component={PetEvolutionScreen}
                  options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              </>
            )}
            <Stack.Screen name="FriendsMain" component={FriendsStack}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="FocusMain" component={FocusStack}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  )
}

const s = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
})
