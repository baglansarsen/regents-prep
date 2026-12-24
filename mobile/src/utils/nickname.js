/**
 * nickname — the only name other students ever see.
 *
 * A nickname is worked out from the account's uid, so every screen can show one
 * for any student without a stored name: it covers accounts whose public docs
 * still hold a real name, and there is no free text to moderate.
 *
 * Kept import-free: scripts/replace-public-names.mjs uses it too. Changing the
 * word lists or the hash renames every student.
 */
const ADJECTIVES = [
  'Amber', 'Brave', 'Bright', 'Calm', 'Clever', 'Cosmic', 'Curious', 'Daring',
  'Eager', 'Epic', 'Gentle', 'Golden', 'Happy', 'Honest', 'Jolly', 'Kind',
  'Lively', 'Lucky', 'Lunar', 'Mellow', 'Mighty', 'Nimble', 'Noble', 'Patient',
  'Polar', 'Proud', 'Quick', 'Quiet', 'Royal', 'Silver', 'Solar', 'Speedy',
  'Steady', 'Stellar', 'Sunny', 'Swift', 'Trusty', 'Vivid', 'Wise', 'Witty',
]

const ANIMALS = [
  'Badger', 'Beaver', 'Bison', 'Bluebird', 'Bobcat', 'Cardinal', 'Condor', 'Coyote',
  'Crane', 'Dolphin', 'Eagle', 'Falcon', 'Finch', 'Fox', 'Gecko', 'Hawk',
  'Heron', 'Husky', 'Jaguar', 'Kestrel', 'Koala', 'Lemur', 'Leopard', 'Lynx',
  'Marten', 'Moose', 'Narwhal', 'Ocelot', 'Orca', 'Osprey', 'Otter', 'Owl',
  'Panda', 'Penguin', 'Puffin', 'Raven', 'Robin', 'Seal', 'Tiger', 'Wolf',
]

// FNV-1a with a final mix, so uids that differ by one character land far apart.
function hash(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  return h >>> 0
}

/** Same uid, same nickname, on every device: "Brave Otter 42". */
export function nicknameFor(uid) {
  if (!uid) return 'Student'
  let h = hash(String(uid))
  const adjective = ADJECTIVES[h % ADJECTIVES.length]
  h = Math.floor(h / ADJECTIVES.length)
  const animal = ANIMALS[h % ANIMALS.length]
  h = Math.floor(h / ANIMALS.length)
  return `${adjective} ${animal} ${10 + (h % 90)}`
}

/**
 * The name to show for someone in the student's own social screens. Friends made
 * before nicknames keep the name already saved in the student's private friends
 * list; everyone else is a nickname.
 */
export function nameForPerson(uid, friends = []) {
  const friend = friends.find((f) => f.id === uid || f.uid === uid)
  return friend?.displayName ?? nicknameFor(uid)
}
