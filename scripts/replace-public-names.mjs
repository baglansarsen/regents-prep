#!/usr/bin/env node
/**
 * Replace the student names already stored in shared Firestore docs with the
 * nicknames the app shows (mobile/src/utils/nickname.js).
 *
 *   leaderboard.displayName, friendCodes.displayName + photoURL  readable by every signed-in user
 *   friendRequests.fromName, challenges.fromName + toName        readable by the two students involved
 *
 * It leaves alone each account's own profile name, students' private friends
 * lists (so friends still recognize each other) and classroom rosters.
 *
 * Usage (from the repo root, after `npm install`):
 *   node scripts/replace-public-names.mjs --sa path/to/serviceAccount.json           # counts only, changes nothing
 *   node scripts/replace-public-names.mjs --sa path/to/serviceAccount.json --apply   # writes; cannot be undone
 *
 * Safe to run again: it only touches docs that still differ. App versions from
 * before nicknames, and the Chromebook site, write the real name back when the
 * student earns points, so run it again once students have updated.
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { nicknameFor } from '../mobile/src/utils/nickname.js'

const BATCH_LIMIT = 400 // Firestore caps batches at 500

// For each collection: the fields that should change in one doc.
export const PLANS = {
  leaderboard:    (id, d) => rename(d, { displayName: id }),
  friendCodes:    (_id, d) => ({
    ...rename(d, { displayName: d.uid }),
    ...(d.photoURL ? { photoURL: null } : {}),
  }),
  friendRequests: (_id, d) => rename(d, { fromName: d.fromUid }),
  challenges:     (_id, d) => rename(d, { fromName: d.fromUid, toName: d.toUid }),
}

function rename(data, fields) {
  const changes = {}
  for (const [field, uid] of Object.entries(fields)) {
    if (data[field] === undefined || !uid) continue
    const nickname = nicknameFor(uid)
    if (data[field] !== nickname) changes[field] = nickname
  }
  return changes
}

/** Returns how many docs differ per collection; writes them only with apply. */
export async function replacePublicNames(db, { apply = false } = {}) {
  const counts = {}
  for (const [name, plan] of Object.entries(PLANS)) {
    const snap = await db.collection(name).get()
    const todo = snap.docs
      .map((d) => ({ ref: d.ref, changes: plan(d.id, d.data()) }))
      .filter(({ changes }) => Object.keys(changes).length > 0)
    counts[name] = { total: snap.docs.length, toChange: todo.length }
    if (!apply) continue
    for (let i = 0; i < todo.length; i += BATCH_LIMIT) {
      const batch = db.batch()
      for (const { ref, changes } of todo.slice(i, i + BATCH_LIMIT)) batch.update(ref, changes)
      await batch.commit()
    }
  }
  return counts
}

async function main() {
  const argv = process.argv.slice(2)
  const saPath = argv.includes('--sa') ? argv[argv.indexOf('--sa') + 1] : process.env.SA_PATH
  const apply = argv.includes('--apply')
  if (!saPath) {
    console.error('Missing --sa <serviceAccount.json>')
    process.exit(1)
  }
  const { default: admin } = await import('firebase-admin')
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(readFileSync(saPath, 'utf8'))) })

  // Counts only: names are never printed.
  const counts = await replacePublicNames(admin.firestore(), { apply })
  for (const [name, { total, toChange }] of Object.entries(counts)) {
    console.log(`${name.padEnd(15)} ${toChange} of ${total} ${apply ? 'changed' : 'would change'}`)
  }
  if (!apply) console.log('\nNothing was written. Add --apply to make these changes.')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
