import React, { useEffect } from 'react'
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { T } from '../styles/duo'
import ShareCard from './ShareCard'
import CardPreview from './CardPreview'
import ShareActions from './ShareActions'
import { useShareCard } from '../hooks/useShareCard'
import { SUBJECT_META } from '../content/subjects'
import { shareCardContent } from '../utils/shareCardCopy'
import { shareMessage } from '../utils/shareCode'
import { logEvent } from '../utils/analytics'

/**
 * Preview-then-share bottom sheet. Shows the branded ShareCard so the user
 * sees exactly what they're posting, with one-tap share to the native sheet.
 * `variant` selects the achievement story (see utils/shareCardCopy.js);
 * omit it for the classic quiz-result card.
 *
 * <ShareCardSheet visible={show} onClose={...} pct={92} correct={11} total={12}
 *                 subject="algebra-2" streak={5} topic="Polynomials" />
 * <ShareCardSheet visible variant="practice_exam" scaled={72} subject="algebra-2" ... />
 */
export default function ShareCardSheet({ visible, onClose, variant = 'quiz_result', ...cardProps }) {
  const { C } = useTheme()
  const { cardRef, sharing, shareCard, shareText } = useShareCard()
  const meta = SUBJECT_META[cardProps.subject] ?? { name: 'Regents' }
  const spec = shareCardContent(variant, { ...cardProps, subjectName: meta.name })

  useEffect(() => {
    if (visible) logEvent('share_sheet_opened', { variant, pct: cardProps.pct, subject: cardProps.subject })
  }, [visible])

  const message = shareMessage(spec.fallbackMessage, cardProps.code)
  const logShared = (as) => logEvent('share_completed', { variant, pct: cardProps.pct, subject: cardProps.subject, as })

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={s.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={[s.sheet, { backgroundColor: C.surface }]}>
        <View style={[s.handle, { backgroundColor: C.border }]} />
        <Text style={[T.h3, { color: C.text, marginBottom: 14 }]}>{spec.sheetTitle}</Text>

        <CardPreview cardRef={cardRef}>
          <ShareCard variant={variant} {...cardProps} />
        </CardPreview>

        <ShareActions
          sharing={sharing}
          onClose={onClose}
          // iOS can't distinguish share vs dismiss for a picture: an upper bound
          onPicture={async () => { if (await shareCard({ message })) logShared('picture') }}
          onLink={async () => { if (await shareText(message)) logShared('link') }}
        />
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
    alignItems: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 2, marginBottom: 14 },
})
