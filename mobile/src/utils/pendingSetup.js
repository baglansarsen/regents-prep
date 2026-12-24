import AsyncStorage from '@react-native-async-storage/async-storage'

/**
 * Setup answers given before there is an account to save them to:
 *   { subject, examDateStr, target }
 * hooks/useSetupGate.js moves them into the account that comes next.
 */
const KEY = '@pending_setup_v1'

export async function savePendingSetup(answers) {
  await AsyncStorage.setItem(KEY, JSON.stringify(answers))
}

export async function loadPendingSetup() {
  try { return JSON.parse(await AsyncStorage.getItem(KEY)) } catch { return null }
}

export const clearPendingSetup = () => AsyncStorage.removeItem(KEY).catch(() => {})
