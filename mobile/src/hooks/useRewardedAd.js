/**
 * useRewardedAd — wraps react-native-google-mobile-ads rewarded interstitial lifecycle.
 * No-ops gracefully in Expo Go (where the native module is absent).
 * In a custom dev build / production the ad pre-loads on mount.
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { Platform } from 'react-native'
import { ADS_AVAILABLE, AD_REQUEST_OPTIONS, getAds, initAds } from '../utils/ads'

const AD_UNIT_ID = Platform.select({
  android: 'ca-app-pub-2023523440912350/9872255238',
  ios: 'ca-app-pub-2023523440912350/9118642423',
  default: 'ca-app-pub-2023523440912350/9872255238',
})

export function useRewardedAd({ onReward } = {}) {
  const [ready,   setReady]   = useState(false)
  const [loading, setLoading] = useState(false)
  const onRewardRef = useRef(onReward)
  onRewardRef.current = onReward
  const adRef = useRef(null)

  useEffect(() => {
    if (!ADS_AVAILABLE) return
    const { RewardedInterstitialAd, RewardedAdEventType, AdEventType, TestIds } = getAds()
    if (!RewardedInterstitialAd) return

    const unitId = __DEV__
      ? (TestIds?.REWARDED_INTERSTITIAL ?? 'ca-app-pub-3940256099942544/5354046379')
      : AD_UNIT_ID

    const ad = RewardedInterstitialAd.createForAdRequest(unitId, AD_REQUEST_OPTIONS)
    adRef.current = ad

    let retryTimer = null
    let cancelled = false

    const unsubLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => { setReady(true); setLoading(false) })
    const unsubEarned = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { onRewardRef.current?.() })
    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => { setReady(false); setLoading(true); ad.load() })
    const unsubError  = ad.addAdEventListener(AdEventType.ERROR,  (err) => {
      console.warn('[AdMob Error]', err)
      setReady(false); setLoading(false)
      // Retry after a backoff. Tracked so unmount cancels it — otherwise the
      // timer fires setState/ad.load() on a torn-down hook and chains forever.
      retryTimer = setTimeout(() => { setLoading(true); ad.load() }, 30_000)
    })

    setLoading(true)
    initAds().then((ok) => {
      if (cancelled) return
      if (ok) ad.load()
      else setLoading(false)
    })
    return () => {
      cancelled = true
      if (retryTimer) clearTimeout(retryTimer)
      unsubLoaded(); unsubEarned(); unsubClosed(); unsubError()
    }
  }, [])

  const showAd = useCallback(() => { if (adRef.current && ready) adRef.current.show() }, [ready])
  return { ready, loading, showAd }
}
