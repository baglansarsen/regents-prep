import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { T } from '../styles/duo'
import { SUBJECT_META } from '../content/subjects'
import ReggieMascot from './ReggieMascot'
import ShareCardFooter from './ShareCardFooter'
import { shareCardContent } from '../utils/shareCardCopy'

// ── Fixed brand palette ──────────────────────────────────────────────────────
// The card is always rendered in dark "brand" colors regardless of app theme,
// so every shared image looks consistent on Instagram / Snapchat / iMessage.
const CARD = {
  bg:      '#0F172A',
  surface: '#1E293B',
  border:  '#334155',
  text:    '#F8FAFC',
  muted:   '#94A3B8',
  brand:   '#1FC36B',
  fire:    '#FF9600',
}

/**
 * Branded, capture-able achievement card (square-ish, story-friendly).
 *
 * `variant` picks the readiness story (see utils/shareCardCopy.js):
 *   quiz_result (default) · predicted_up · goal_committed · practice_exam ·
 *   streak_milestone · weak_topic_mastered
 * Remaining props are the variant's inputs (pct/correct/total, scaled,
 * from/to, target, streak, topic) plus `subject`, and `code`, the quiz code a
 * friend can enter to get the same questions.
 *
 * Render it inside a ref'd View (see useShareCard) — typically offscreen or
 * inside a preview modal — then capture + share.
 */
export default function ShareCard({
  variant = 'quiz_result',
  subject = 'living-environment',
  streak = 0,
  code = null,
  ...props
}) {
  const meta = SUBJECT_META[subject] ?? { name: 'Regents', icon: '🎓', color: CARD.brand }
  const spec = shareCardContent(variant, { ...props, streak, subjectName: meta.name })

  return (
    <View style={s.card}>
      {/* Header */}
      <View style={s.header}>
        <Text style={[T.h3, { color: CARD.brand, letterSpacing: 1 }]}>REGENTIFY</Text>
        <View style={[s.subjectPill, { borderColor: meta.color + '80', backgroundColor: meta.color + '22' }]}>
          <Text style={[T.small, { color: CARD.text }]} numberOfLines={1} adjustsFontSizeToFit>{meta.icon} {meta.name}</Text>
        </View>
      </View>

      {/* Variant kicker (e.g. PRACTICE REGENTS EXAM) */}
      {spec.kicker ? (
        <Text style={[T.label, { color: CARD.muted, letterSpacing: 2 }]}>{spec.kicker}</Text>
      ) : null}

      {/* Reggie and the metric ring */}
      <View style={s.hero}>
        <View style={s.reggie}>
          <ReggieMascot pose={spec.pose} size={116} />
        </View>
        <View style={[s.ring, { borderColor: spec.ringColor }]}>
          <Text style={[T.num, { color: spec.ringColor, fontSize: 40 }]}>{spec.ringValue}</Text>
          <Text style={[T.small, { color: CARD.muted }]}>{spec.ringLabel}</Text>
        </View>
      </View>

      <Text style={[T.h2, { color: CARD.text, textAlign: 'center' }]}>{spec.copy}</Text>
      {spec.subCopy ? (
        <Text style={[T.small, { color: CARD.muted, textAlign: 'center' }]} numberOfLines={2}>
          {spec.subCopy}
        </Text>
      ) : null}

      {/* Streak (hidden when the ring already shows it) */}
      {spec.showStreak && streak > 0 && (
        <View style={s.streakRow}>
          <Text style={{ fontSize: 18 }}>🔥</Text>
          <Text style={[T.body, { color: CARD.fire }]}>{streak}-day streak</Text>
        </View>
      )}

      <ShareCardFooter line={spec.footerLine} code={code} />
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    width: 340,
    backgroundColor: CARD.bg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CARD.border,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  header: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  subjectPill: {
    borderWidth: 1,
    borderRadius: 999,
    flexShrink: 1,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  // Light, so his dark cap shows
  reggie: { width: 126, height: 126, borderRadius: 63, backgroundColor: '#D6F5E3', alignItems: 'center', justifyContent: 'center' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ring: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 7,
    backgroundColor: CARD.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: CARD.surface,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
})
