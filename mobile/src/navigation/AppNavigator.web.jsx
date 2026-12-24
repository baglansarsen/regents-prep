import React, { useEffect, useState } from 'react'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuthContext } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useSetupGate } from '../hooks/useSetupGate'
import { PETS_ENABLED } from '../config/features'

import LoginScreen              from '../screens/LoginScreen'
import SetupScreen              from '../screens/SetupScreen'
import PetPickerScreen, { petChosenKey } from '../screens/PetPickerScreen'
import TabNavigator             from './TabNavigator'
import ExamScreen               from '../screens/ExamScreen'
import ExamResultsScreen        from '../screens/ExamResultsScreen'
import PetShopScreen            from '../screens/PetShopScreen'
import PetScreen                from '../screens/PetScreen'
import PetEvolutionScreen       from '../screens/PetEvolutionScreen'

const Stack = createStackNavigator()

/** onReady: called once, when the first screen (not the spinner) is rendered. */
export default function AppNavigator({ onReady }) {
  const { user, loading } = useAuthContext()
  const { C, isDark, themeChosen } = useTheme()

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
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {!user ? (
          // The first screen listed is the one that opens.
          knownDevice ? [login, setup] : [setup, login]

        ) : (PETS_ENABLED && !petChosen) ? (
          <Stack.Screen name="PetPicker">
            {(props) => <PetPickerScreen {...props} onComplete={() => setPetChosen(true)} />}
          </Stack.Screen>

        ) : needsSetup ? (
          <Stack.Screen name="FinishSetup">
            {() => <SetupScreen signedIn onComplete={completeSetup} />}
          </Stack.Screen>

        ) : (
          <>
            <Stack.Screen name="Main"        component={TabNavigator} />
            <Stack.Screen name="Exam"        component={ExamScreen} />
            <Stack.Screen name="ExamResults" component={ExamResultsScreen} />
            {PETS_ENABLED && (
              <>
                <Stack.Screen name="PetShop"     component={PetShopScreen} />
                <Stack.Screen name="Pet"         component={PetScreen} />
                <Stack.Screen name="PetEvolution" component={PetEvolutionScreen} />
              </>
            )}
          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  )
}

const s = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
})
