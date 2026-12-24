import { nameForPerson, nicknameFor } from '../nickname'

describe('nicknameFor', () => {
  test('is the same every time for one account', () => {
    expect(nicknameFor('abc123')).toBe(nicknameFor('abc123'))
  })

  // Pinned: a change to the word lists or the hash would rename every student.
  test('does not change between releases', () => {
    expect([nicknameFor('u1'), nicknameFor('kP3xQ9vLmZaT7rYbN2cWsD5eFgH1')]).toEqual(['Golden Raven 16', 'Speedy Puffin 51'])
  })

  test('is two words and a two-digit number', () => {
    for (let i = 0; i < 500; i++) {
      expect(nicknameFor(`user-${i}`)).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+ [1-9][0-9]$/)
    }
  })

  test('rarely repeats, even for similar uids', () => {
    const names = new Set(Array.from({ length: 1000 }, (_, i) => nicknameFor(`user-${i}`)))
    expect(names.size).toBeGreaterThan(985)
  })

  test('falls back when there is no account', () => {
    expect(nicknameFor(undefined)).toBe('Student')
  })
})

describe('nameForPerson', () => {
  const friends = [{ id: 'f1', displayName: 'Ana' }, { id: 'f2' }]

  test('a saved friend keeps the name in the private friends list', () => {
    expect(nameForPerson('f1', friends)).toBe('Ana')
  })

  test('everyone else is a nickname', () => {
    expect(nameForPerson('f2', friends)).toBe(nicknameFor('f2'))
    expect(nameForPerson('stranger', friends)).toBe(nicknameFor('stranger'))
  })
})
