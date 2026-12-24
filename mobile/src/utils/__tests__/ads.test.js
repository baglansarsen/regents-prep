/** Every ad request must be non-personalized, and none may go out before AdMob is told so. */
function load({ available = true, configure = jest.fn(async () => {}) } = {}) {
  jest.resetModules()
  const calls = []
  const initialize = jest.fn(async () => { calls.push('initialize') })
  const setRequestConfiguration = jest.fn(async (c) => { calls.push('configure'); return configure(c) })
  jest.doMock('react-native', () => ({
    TurboModuleRegistry: { get: () => (available ? {} : null) },
  }))
  jest.doMock('react-native-google-mobile-ads', () => ({
    __esModule: true,
    default: () => ({ initialize, setRequestConfiguration }),
  }))
  return { ads: require('../ads'), calls, initialize, setRequestConfiguration }
}

test('tags every request before AdMob starts, once', async () => {
  const { ads, calls, setRequestConfiguration } = load()
  expect(await Promise.all([ads.initAds(), ads.initAds()])).toEqual([true, true])
  expect(calls).toEqual(['configure', 'initialize'])
  expect(setRequestConfiguration).toHaveBeenCalledWith({ tagForUnderAgeOfConsent: true })
  expect(ads.AD_REQUEST_OPTIONS.requestNonPersonalizedAdsOnly).toBe(true)
})

test('allows no ads if the tag could not be set', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  const { ads, initialize } = load({ configure: async () => { throw new Error('no') } })
  expect(await ads.initAds()).toBe(false)
  expect(initialize).not.toHaveBeenCalled()
  warn.mockRestore()
})

test('does nothing where AdMob is not installed', async () => {
  const { ads } = load({ available: false })
  expect(await ads.initAds()).toBe(false)
})
