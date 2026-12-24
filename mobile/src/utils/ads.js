/**
 * ads — one place that loads and configures AdMob.
 *
 * Students are mostly 13-17, so no one gets personalized ads: every request
 * carries the under-age tag, which turns off personalized ads, third-party ad
 * vendors and the advertising identifier. The app never asks for tracking
 * permission. patches/react-native-google-mobile-ads also turns off Google's
 * first-party ID on iOS.
 */
import { TurboModuleRegistry } from 'react-native'

// Check once at load time; avoids the TurboModuleRegistry.getEnforcing throw in
// Expo Go. On web TurboModuleRegistry may be undefined.
export const ADS_AVAILABLE = !!TurboModuleRegistry?.get?.('RNGoogleMobileAdsModule')

export const REQUEST_CONFIGURATION = { tagForUnderAgeOfConsent: true }
export const AD_REQUEST_OPTIONS = { requestNonPersonalizedAdsOnly: true }

let _ads = null
export function getAds() {
  if (!ADS_AVAILABLE) return {}
  if (_ads) return _ads
  try { _ads = require('react-native-google-mobile-ads') } catch { _ads = {} }
  return _ads
}

let _ready = null
/**
 * Configures AdMob, then starts it. Resolves to true once ads may be requested,
 * or false if they must not be. Ads wait for this, so none can go out untagged.
 */
export function initAds() {
  if (!_ready) _ready = start()
  return _ready
}

async function start() {
  const { default: mobileAds } = getAds()
  if (typeof mobileAds !== 'function') return false
  try {
    await mobileAds().setRequestConfiguration(REQUEST_CONFIGURATION)
    await mobileAds().initialize()
    return true
  } catch (err) {
    console.warn('[AdMob] SDK Initialization Error', err)
    return false
  }
}
