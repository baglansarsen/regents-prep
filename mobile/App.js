import React, { useEffect, useState } from 'react'
import { View, StyleSheet, Platform } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import {
  useFonts,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
} from '@expo-google-fonts/nunito'
import {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka'
import { ThemeProvider, useTheme } from './src/context/ThemeContext'
import { AuthProvider, useAuthContext } from './src/context/AuthContext'
import { SubjectProvider } from './src/context/SubjectContext'
import { GoalProvider } from './src/context/GoalContext'
import { DoubleRPProvider } from './src/context/DoubleRPContext'
import { LivesProvider } from './src/context/LivesContext'
import { SubscriptionProvider } from './src/context/SubscriptionContext'
import { PetProvider }    from './src/context/PetContext'
import { SpeechProvider } from './src/context/SpeechContext'
import { StreakProvider } from './src/context/StreakContext'
import { TourProvider } from './src/context/TourContext'
import { PreferencesProvider } from './src/context/PreferencesContext'
import { LaunchContext } from './src/context/LaunchContext'
import LaunchReveal from './src/motion/LaunchReveal'
import AppNavigator from './src/navigation/AppNavigator'
import { GoalNotificationBridge } from './src/hooks/useGoalNotificationScheduler'
import { initAds } from './src/utils/ads'

if (Platform.OS !== 'web') SplashScreen.preventAutoHideAsync()

function Inner() {
  const { isDark } = useTheme()
  const [fontsLoaded] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  })
  const [fontTimeout, setFontTimeout] = useState(false)

  const { user } = useAuthContext()
  const [appReady, setAppReady] = useState(false)
  const [launched, setLaunched] = useState(false)

  // On web, don't block forever if fonts fail — render after 3 s regardless
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const t = setTimeout(() => setFontTimeout(true), 3000)
    return () => clearTimeout(t)
  }, [])

  if (!fontsLoaded && !fontTimeout) return null

  const rootStyle = Platform.OS === 'web'
    ? [s.root, s.webContainer, { backgroundColor: isDark ? '#0f172a' : '#ffffff', borderColor: isDark ? '#1e293b' : '#cbd5e1', height: '100%' }]
    : s.root;

  const wrapperStyle = Platform.OS === 'web'
    ? { flex: 1, backgroundColor: isDark ? '#020617' : '#f1f5f9', justifyContent: 'center', minHeight: '100vh', height: '100vh' }
    : { flex: 1 };

  return (
    <View style={wrapperStyle}>
      <View style={rootStyle}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <GoalNotificationBridge />
        <LaunchContext.Provider value={launched}>
          <AppNavigator onReady={() => setAppReady(true)} />
        </LaunchContext.Provider>
        <LaunchReveal
          ready={appReady}
          long={!user}
          onShown={() => { if (Platform.OS !== 'web') SplashScreen.hideAsync() }}
          onUncover={() => setLaunched(true)}
        />
      </View>
    </View>
  )
}

export default function App() {
  useEffect(() => { initAds() }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <PreferencesProvider>
    <ThemeProvider>
      <AuthProvider>
        <SubjectProvider>
          <GoalProvider>
          <DoubleRPProvider>
            <SubscriptionProvider>
              <LivesProvider>
                <PetProvider>
                  <SpeechProvider>
                    <TourProvider>
                      <StreakProvider>
                        <Inner />
                      </StreakProvider>
                    </TourProvider>
                  </SpeechProvider>
                </PetProvider>
              </LivesProvider>
            </SubscriptionProvider>
          </DoubleRPProvider>
          </GoalProvider>
        </SubjectProvider>
      </AuthProvider>
    </ThemeProvider>
    </PreferencesProvider>
    </GestureHandlerRootView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1 },
  webContainer: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
})
