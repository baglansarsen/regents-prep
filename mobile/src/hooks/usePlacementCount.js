import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { diagnosticTakenKey } from '../utils/storageKeys'

/** 1 once this account has taken the placement test, else 0. */
export function usePlacementCount(uid) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!uid) return
    AsyncStorage.getItem(diagnosticTakenKey(uid))
      .then((done) => setCount(done ? 1 : 0))
      .catch(() => {})
  }, [uid])
  return count
}
