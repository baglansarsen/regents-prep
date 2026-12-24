import React, { useEffect } from 'react'
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { T } from '../styles/duo'
import CommitmentCard from './CommitmentCard'
import CardPreview from './CardPreview'
import ShareActions from './ShareActions'
import { useShareCard } from '../hooks/useShareCard'
import { SUBJECT_META } from '../content/subjects'
import { shareMessage } from '../utils/shareCode'
import { logEvent } from '../utils/analytics'

/**
 * Preview-then-share sheet for the goal commitment card. Sibling of
 * ShareCardSheet (kept separate — that sheet's copy/analytics are
 * quiz-result-specific).
 *
 * <GoalShareSheet visible onClose={...} subject="living-environment"
 *                 target={75} examDateStr="2026-06-16" daysToExam={23}
 *                 baselineScore={58} streak={5} />
 */
export default function GoalShareSheet({ visible, onClose, ...cardProps }) {
  const { C } = useTheme()
  const { cardRef, sharing, shareCard, shareText } = useShareCard()
  const meta = SUBJECT_META[cardProps.subject] ?? { name: 'Regents' }

  useEffect(() => {
    if (visible) logEvent('goal_share_sheet_opened', { target: cardProps.target, subject: cardProps.subject })
  }, [visible])

  const fallbackMessage =
    `I'm committing to a ${cardProps.target} on the ${meta.name} Regents` +
    (cardProps.examDateStr ? ` (${cardProps.examDateStr})` : '') +
    '. Hold me to it. 🎯'

  const message = shareMessage(fallbackMessage)
  const logShared = (as) => logEvent('goal_share_completed', { target: cardProps.target, subject: cardProps.subject, as })

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={s.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={[s.sheet, { backgroundColor: C.surface }]}>
        <View style={[s.handle, { backgroundColor: C.border }]} />
        <Text style={[T.h3, { color: C.text, marginBottom: 14 }]}>Make it official 🤝</Text>

        <CardPreview cardRef={cardRef}>
          <CommitmentCard {...cardProps} />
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
