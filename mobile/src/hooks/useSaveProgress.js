import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuthContext } from '../context/AuthContext'
import { useSubject } from '../context/SubjectContext'
import { tourDoneKey } from '../context/TourContext'
import { useAuth } from './useAuth'

const TAKEN = new Set(['auth/credential-already-in-use', 'auth/email-already-in-use', 'auth/account-exists-with-different-credential'])
const MESSAGES = {
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/network-request-failed': 'You seem to be offline. Check your connection and try again.',
}

function readable(e) {
  const text = TAKEN.has(e.code)
    ? 'That account is already used with Regentify, so this phone’s progress can’t be added to it. Try a different one.'
    : MESSAGES[e.code]
  return text ? Object.assign(new Error(text), { code: e.code }) : e
}

/** save('google' | 'apple' | 'email', { email, password }): guest → account, keeping everything. */
export function useSaveProgress() {
  const { user, refreshUser } = useAuthContext()
  const { subject } = useSubject()
  const { linkGuest } = useAuth()

  return async function save(method, details) {
    const { uid } = user
    // Someone who has been studying as a guest isn't new: no placement test, no tour.
    await AsyncStorage.multiSet([[`@placementDone_v1_${uid}`, '1'], [tourDoneKey(uid), '1']])
    try {
      await linkGuest(method, details)
    } catch (e) {
      throw readable(e)
    }
    // Guests' exam choice is kept on the phone only; the account needs it to
    // recognise them on a new one. Not awaited: it waits for a connection.
    const updatedAt = new Date().toISOString()
    setDoc(doc(db, 'users', uid, 'meta', 'subject'), { value: subject, updatedAt }, { merge: true }).catch(() => {})
    setDoc(doc(db, 'users', uid, 'meta', 'tour'), { value: true, updatedAt }, { merge: true }).catch(() => {})
    refreshUser()
  }
}
