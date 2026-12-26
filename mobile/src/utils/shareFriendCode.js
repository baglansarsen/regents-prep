import { Share } from 'react-native'
import { APP_STORE_URL } from './shareCode'

/** Open the share sheet, which can also copy, with the student's friend code. */
export function shareFriendCode(code) {
  return Share.share({
    message: `Add me on Regentify! Open Social, tap Add and enter ${code}.\n${APP_STORE_URL}`,
  }).catch(() => {})
}
