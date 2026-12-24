/**
 * publicIdentity — swaps a real name for the student's nickname in the two docs
 * that every signed-in user can read: leaderboard/{uid} and friendCodes/{code}.
 *
 * Runs at each app start, because accounts from before nicknames still have a
 * real name there and an older version of the app on another device can write it
 * back. Only writes when the stored name is wrong.
 */
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { nicknameFor } from './nickname'

async function replaceName(ref, nickname) {
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const stored = snap.data().displayName
  if (stored === undefined || stored === nickname) return
  await updateDoc(ref, { displayName: nickname })
}

export async function replacePublicNames(uid) {
  if (!uid) return
  const nickname = nicknameFor(uid)
  try {
    await replaceName(doc(db, 'leaderboard', uid), nickname)
  } catch (e) {
    console.warn('[publicIdentity] leaderboard', e?.message)
  }
  try {
    const profile = await getDoc(doc(db, 'users', uid, 'meta', 'profile'))
    const code = profile.exists() ? profile.data().friendCode : null
    if (code) await replaceName(doc(db, 'friendCodes', code), nickname)
  } catch (e) {
    console.warn('[publicIdentity] friendCodes', e?.message)
  }
}
