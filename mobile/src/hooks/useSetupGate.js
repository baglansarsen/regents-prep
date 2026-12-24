import { useCallback, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useGoal } from '../context/GoalContext'
import { useSubject } from '../context/SubjectContext'
import { clearPendingSetup, loadPendingSetup } from '../utils/pendingSetup'

const DONE_PREFIX = '@subject_chosen_v1_'
const doneKey = (uid) => `${DONE_PREFIX}${uid}`

async function hasFinishedSetup(user) {
  if (await AsyncStorage.getItem(doneKey(user.uid))) return true
  if (user.isAnonymous) return false
  // New phone or reinstall: the account remembers.
  const snap = await getDoc(doc(db, 'users', user.uid, 'meta', 'subject'))
  if (!snap.exists()) return false
  AsyncStorage.setItem(doneKey(user.uid), '1').catch(() => {})
  return true
}

/**
 * Whether this person still needs setup (exam, date, goal score).
 *
 * loading        still finding out, or saving their answers
 * needsSetup     signed in, but never set up
 * knownDevice    someone has set up on this phone before, so a signed-out
 *                visitor sees Log In first
 * completeSetup  save the answers and open the app
 *
 * Answers given before signing in wait in utils/pendingSetup.js. They only fill
 * in an account that has none, so logging in to an old account never replaces
 * its exam or goal.
 */
export function useSetupGate(user) {
  const { setSubject } = useSubject()
  const { commitGoal, loaded: goalsLoaded } = useGoal()
  const [done, setDone] = useState(null)
  const [answers, setAnswers] = useState(null)
  const [knownDevice, setKnownDevice] = useState(null)

  useEffect(() => {
    let cancelled = false
    setDone(null)
    setAnswers(null)
    ;(async () => {
      if (!user) {
        const keys = await AsyncStorage.getAllKeys().catch(() => [])
        if (!cancelled) setKnownDevice(keys.some((k) => k.startsWith(DONE_PREFIX)))
        return
      }
      const finished = await hasFinishedSetup(user).catch(() => false)
      const pending = finished ? null : await loadPendingSetup()
      if (finished) clearPendingSetup()
      if (cancelled) return
      setAnswers(pending)
      setDone(finished)
    })()
    return () => { cancelled = true }
  }, [user])

  // Wait for the goals to load first: the load would overwrite a goal set before it.
  useEffect(() => {
    if (!user || !answers || !goalsLoaded) return
    setSubject(answers.subject)
    // Not awaited: the goal applies at once, and the cloud write waits for a connection.
    commitGoal(answers.subject, answers.target, null, answers.examDateStr).catch(() => {})
    AsyncStorage.setItem(doneKey(user.uid), '1').catch(() => {})
    clearPendingSetup()
    setDone(true)
    setAnswers(null)
  }, [user, answers, goalsLoaded])

  return {
    loading: user ? done === null || !!answers : knownDevice === null,
    needsSetup: !!user && !done && !answers,
    knownDevice: !!knownDevice,
    completeSetup: useCallback((next) => setAnswers(next), []),
  }
}
