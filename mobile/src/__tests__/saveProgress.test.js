/**
 * A guest who adds an account keeps their uid and everything saved under it.
 */
import React from 'react'
import { Alert } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native')
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }
})
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }))
jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: require('../theme').dark }) }))
jest.mock('../context/SubjectContext', () => ({ useSubject: () => ({ subject: 'geometry' }) }))
jest.mock('../utils/publicIdentity', () => ({ replacePublicNames: jest.fn() }))
jest.mock('../firebase', () => ({ auth: { currentUser: null }, db: {} }))
jest.mock('firebase/firestore', () => ({
  doc: (_db, ...p) => p.join('/'),
  getDoc: jest.fn(async () => ({ exists: () => false })),
  setDoc: jest.fn(async () => {}),
}))
jest.mock('firebase/auth', () => ({
  // Like Firebase, this never reports a guest becoming an account.
  onAuthStateChanged: (auth, cb) => { cb(auth.currentUser); return () => {} },
  linkWithCredential: jest.fn(async (user) => { user.isAnonymous = false }),
  EmailAuthProvider: { credential: (email, password) => ({ email, password }) },
  GoogleAuthProvider: {}, OAuthProvider: jest.fn(),
}))

const { linkWithCredential } = require('firebase/auth')
const { setDoc } = require('firebase/firestore')
const { auth } = require('../firebase')
const { AuthProvider, useAuthContext } = require('../context/AuthContext')
const SaveProgressScreen = require('../screens/SaveProgressScreen').default

function Kind() {
  const { Text } = require('react-native')
  const { user } = useAuthContext()
  return <Text>{user?.isAnonymous ? `guest ${user.uid}` : `account ${user?.uid}`}</Text>
}

async function submit() {
  await render(<AuthProvider><Kind /><SaveProgressScreen navigation={{ goBack: jest.fn() }} /></AuthProvider>)
  await screen.findByText('guest g1')
  await fireEvent.changeText(screen.getByLabelText('Email address'), ' a@example.com ')
  await fireEvent.changeText(screen.getByLabelText('Password'), 'secret1')
  await fireEvent.press(screen.getByText('Save my progress'))
}

beforeEach(async () => {
  jest.clearAllMocks()
  await AsyncStorage.clear()
  auth.currentUser = { uid: 'g1', isAnonymous: true, providerData: [] }
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

test('the guest becomes an account with the same uid, and the app notices', async () => {
  await submit()
  expect(await screen.findByText('account g1')).toBeOnTheScreen()
  expect(screen.getByText(/^Saved\./)).toBeOnTheScreen()
  expect(linkWithCredential).toHaveBeenCalledWith(auth.currentUser, { email: 'a@example.com', password: 'secret1' })
})

test('they are not treated as new: exam saved, no placement test or tour', async () => {
  await submit()
  await screen.findByText('account g1')
  expect(setDoc).toHaveBeenCalledWith('users/g1/meta/subject', expect.objectContaining({ value: 'geometry' }), { merge: true })
  expect(await AsyncStorage.getItem('@placementDone_v1_g1')).toBe('1')
  expect(await AsyncStorage.getItem('@tour_done_v1_g1')).toBe('1')
})

test('an account that is already in use changes nothing and says why', async () => {
  linkWithCredential.mockRejectedValueOnce(Object.assign(new Error('raw'), { code: 'auth/email-already-in-use' }))
  await submit()
  await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith(expect.any(String), expect.stringMatching(/already used/)))
  expect(screen.getByText('guest g1')).toBeOnTheScreen()
  expect(setDoc).not.toHaveBeenCalled()
})
