import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Alert, Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { useLaunched } from '../context/LaunchContext'
import { FIRST_LESSONS } from '../content/firstLessons'
import { SUBJECTS, SUBJECT_META } from '../content/subjects'
import { GOAL_TIERS, tierFor } from '../data/goalConfig'
import GuidedChoices from '../components/GuidedChoices'
import LessonFigure from '../components/LessonFigure'
import SignInButtons from '../components/SignInButtons'
import { useAuth } from '../hooks/useAuth'
import AnimatedReggie from '../motion/AnimatedReggie'
import PressableDuo from '../motion/PressableDuo'
import SpeechBubble from '../motion/SpeechBubble'
import { DUR, EASE, NATIVE_DRIVER } from '../motion/tokens'
import { useReducedMotion } from '../motion/useReducedMotion'
import { T, duoBtnOutline } from '../styles/duo'
import { getUpcomingExamSessions } from '../utils/examDates'
import { hapticTick } from '../utils/haptics'
import { savePendingSetup } from '../utils/pendingSetup'
import { shortDate } from '../utils/studyPlanCopy'
import { getSubjectData } from '../utils/subjectData'

// Living Environment is left out: its last Regents was June 2026
// (data/regentsCalendar.js), and its students now sit Life Science: Biology.
const EXAMS = [
  ['Math', [SUBJECTS.ALGEBRA_1, SUBJECTS.GEOMETRY, SUBJECTS.ALGEBRA_2]],
  ['Science', [SUBJECTS.LIFE_SCIENCE, SUBJECTS.EARTH_SCIENCE, SUBJECTS.CHEMISTRY, SUBJECTS.PHYSICS]],
  ['English and history', [SUBJECTS.ENGLISH, SUBJECTS.GLOBAL_HISTORY, SUBJECTS.US_HISTORY]],
]

/**
 * First-time setup: exam, date, one idea learned, goal score. An account comes
 * last and is optional, so a student sees what the app does before it asks for
 * anything.
 *
 * signedIn    there is already an account, so skip that step and hand the
 *             answers to onComplete({ subject, examDateStr, target })
 */
export default function SetupScreen({ navigation, signedIn = false, onComplete }) {
  const { C } = useTheme()
  const s = useMemo(() => makeStyles(C), [C])
  const launched = useLaunched()
  const { signInAsGuest } = useAuth()

  const steps = signedIn ? ['exam', 'date', 'learn', 'goal'] : ['exam', 'date', 'learn', 'goal', 'account']
  const [at, setAt] = useState(0)
  const step = steps[at]

  const [subject, setSubject] = useState(null)
  const [session, setSession] = useState(null)
  const [picked, setPicked] = useState(null)
  const [target, setTarget] = useState(75)
  const [busy, setBusy] = useState(false)

  const lesson = FIRST_LESSONS[subject]
  const solved = !!lesson && picked === lesson.correct

  const next = () => setAt((i) => i + 1)
  const back = () => setAt((i) => i - 1)

  function pickExam(id) {
    hapticTick()
    if (id !== subject) { setSubject(id); setSession(null); setPicked(null) }
    next()
  }

  function pickDate(sn) {
    hapticTick()
    setSession(sn)
    next()
  }

  const answers = { subject, examDateStr: session?.dateStr, target }

  function finishGoal() {
    if (signedIn) onComplete(answers)
    else next()
  }

  // Signing in unmounts this screen, so the answers are saved first.
  async function run(signIn) {
    setBusy(true)
    try {
      await savePendingSetup(answers)
      await signIn()
    } catch (e) {
      Alert.alert('That didn’t work', e.message)
    } finally {
      setBusy(false)
    }
  }

  const { pose, line } = reggieFor({ step, lesson, picked, solved })

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topbar}>
        {at > 0 ? (
          <TouchableOpacity onPress={back} disabled={busy} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={26} color={C.textMuted} />
          </TouchableOpacity>
        ) : <View style={s.back} />}
        <View style={s.track} accessibilityRole="progressbar" accessibilityLabel={`Step ${at + 1} of ${steps.length}`}>
          {steps.map((name, i) => (
            <View key={name} style={[s.segment, i <= at && { backgroundColor: C.brand }]} />
          ))}
        </View>
        <View style={s.topRight}>
          {step === 'learn' && !solved && (
            <TouchableOpacity onPress={next} accessibilityRole="button" accessibilityLabel="Skip this lesson" hitSlop={HIT}>
              <Text style={s.link}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={s.reggieRow}>
        <AnimatedReggie
          size={104}
          pose={launched ? pose : 'idle'}
          saying={launched ? line : undefined}
          onPress={() => {}}
          accessibilityHint="Says hello"
        />
        <SpeechBubble
          text={line}
          tone={step === 'learn' && picked != null ? (solved ? C.correct : C.wrong) : undefined}
          style={s.bubble}
        />
      </View>

      <Slide key={step} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          {step === 'exam' && <ExamStep s={s} subject={subject} onPick={pickExam} />}
          {step === 'date' && <DateStep s={s} C={C} subject={subject} session={session} onPick={pickDate} />}
          {step === 'learn' && <LearnStep s={s} lesson={lesson} picked={picked} onPick={setPicked} />}
          {step === 'goal' && <GoalStep s={s} C={C} subject={subject} session={session} target={target} onPick={setTarget} />}
          {step === 'account' && (
            <>
              <SignInButtons disabled={busy} run={run} />
              <TouchableOpacity
                style={[duoBtnOutline(C.border), { marginTop: 10 }]}
                disabled={busy}
                onPress={async () => { await savePendingSetup(answers); navigation.navigate('Login', { mode: 'signup' }) }}
                accessibilityRole="button"
              >
                <Text style={[T.btn, { color: C.text, fontSize: 14 }]}>Use email</Text>
              </TouchableOpacity>
              <Text style={s.fine}>
                Other students see a made-up nickname, not your name.
              </Text>
            </>
          )}
        </ScrollView>

        {step === 'exam' && !signedIn && (
          <TouchableOpacity style={s.footLink} onPress={() => navigation.navigate('Login')} accessibilityRole="button">
            <Text style={s.link}>I already have an account</Text>
          </TouchableOpacity>
        )}
        {step === 'learn' && solved && <Footer s={s} C={C} label="Keep going" onPress={next} />}
        {step === 'goal' && <Footer s={s} C={C} label={signedIn ? 'Start studying' : 'Continue'} onPress={finishGoal} />}
        {step === 'account' && (
          <View style={s.footer}>
            <PressableDuo color={C.brand} darkColor={C.brandDark} onPress={() => run(signInAsGuest)} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={[T.btn, { color: '#fff' }]}>Start without an account</Text>}
            </PressableDuo>
            <Text style={s.fine}>You can save your progress to an account later, in Profile.</Text>
          </View>
        )}
      </Slide>
    </SafeAreaView>
  )
}

function reggieFor({ step, lesson, picked, solved }) {
  switch (step) {
    case 'exam': return { pose: 'wave', line: 'Hi, I’m Reggie. Which Regents are you taking?' }
    case 'date': return { pose: 'think', line: 'When do you take it?' }
    case 'learn':
      if (picked == null) return { pose: 'idle', line: 'Before we plan anything, learn one thing. It isn’t scored, so take a guess.' }
      return { pose: solved ? 'celebrate' : 'oops', line: lesson.feedback[picked] }
    case 'goal': return { pose: 'encourage', line: 'What score are you going for? You can change it any time.' }
    default: return { pose: 'idle', line: 'Want to save your progress, in case you change phones?' }
  }
}

function ExamStep({ s, subject, onPick }) {
  return EXAMS.map(([group, ids]) => (
    <View key={group}>
      <Text style={s.group} accessibilityRole="header">{group}</Text>
      <View style={s.grid}>
        {ids.map((id) => {
          const { name, icon } = SUBJECT_META[id]
          return (
            <TouchableOpacity
              key={id}
              style={[s.exam, id === subject && s.chosen]}
              onPress={() => onPick(id)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={name}
            >
              <Text style={s.examIcon}>{icon}</Text>
              <Text style={s.examName}>{name}</Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  ))
}

function DateStep({ s, C, subject, session, onPick }) {
  return getUpcomingExamSessions(subject).map((sn) => (
    <TouchableOpacity
      key={sn.dateStr}
      style={[s.date, sn.dateStr === session?.dateStr && s.chosen]}
      onPress={() => onPick(sn)}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`${sn.label}, ${sn.days} days away`}
    >
      <View style={{ flex: 1 }}>
        <Text style={[T.h2, { color: C.text }]}>{sn.label}</Text>
        <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>
          {sn.estimated ? 'Date not announced yet' : `${shortDate(sn.dateStr)}, ${sn.time}`}
        </Text>
      </View>
      <DaysLeft days={sn.days} C={C} />
    </TouchableOpacity>
  ))
}

const DaysLeft = ({ days, C }) => (
  <View style={{ alignItems: 'center', minWidth: 56 }}>
    <Text style={[T.num, { fontSize: 28, color: C.brand }]}>{days}</Text>
    <Text style={[T.small, { color: C.textMuted }]}>{days === 1 ? 'day' : 'days'}</Text>
  </View>
)

function LearnStep({ s, lesson, picked, onPick }) {
  return (
    <>
      <Text style={s.title} accessibilityRole="header">{lesson.title}</Text>
      <Text style={s.idea}>{lesson.idea}</Text>
      {lesson.figure && <LessonFigure figure={lesson.figure} />}
      <Text style={s.question}>{lesson.question}</Text>
      <GuidedChoices choices={lesson.choices} correct={lesson.correct} picked={picked} onPick={onPick} />
    </>
  )
}

function GoalStep({ s, C, subject, session, target, onPick }) {
  const data = getSubjectData(subject)
  const unit = data.UNITS[0]
  const taught = !!data.getLearnLesson?.(unit.topic, 0)
  return (
    <>
      <View style={s.tiers}>
        {GOAL_TIERS.map((tier) => {
          const on = tier.value === target
          return (
            <TouchableOpacity
              key={tier.value}
              style={[s.tier, on && s.chosen]}
              onPress={() => { hapticTick(); onPick(tier.value) }}
              activeOpacity={0.75}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${tier.value}, ${tier.label}`}
            >
              <Text style={[T.num, { fontSize: 32, color: on ? C.brand : C.text }]}>{tier.value}</Text>
              <Text style={[T.small, { color: on ? C.text : C.textMuted }]}>{tier.label}</Text>
            </TouchableOpacity>
          )
        })}
      </View>
      <Text style={s.blurb}>{tierFor(target).blurb}</Text>

      <View style={s.plan}>
        <View style={s.planRow}>
          <View style={{ flex: 1 }}>
            <Text style={[T.h3, { color: C.text }]}>{SUBJECT_META[subject].name}</Text>
            <Text style={[T.small, { color: C.textMuted, marginTop: 2 }]}>{session.label} Regents</Text>
          </View>
          <DaysLeft days={session.days} C={C} />
        </View>
        <View style={[s.planRow, s.planNext]}>
          <View style={{ flex: 1 }}>
            <Text style={[T.small, { color: C.textMuted }]}>{taught ? 'First lesson, taught before it’s tested' : 'First unit'}</Text>
            <Text style={[T.h3, { color: C.text, marginTop: 2 }]}>{unit.title}</Text>
          </View>
        </View>
      </View>
    </>
  )
}

const Footer = ({ s, C, label, onPress }) => (
  <View style={s.footer}>
    <PressableDuo color={C.brand} darkColor={C.brandDark} onPress={onPress}>
      <Text style={[T.btn, { color: '#fff' }]}>{label}</Text>
    </PressableDuo>
  </View>
)

/** Each step slides in from the right (a fade under Reduce Motion). */
function Slide({ style, children }) {
  const reduced = useReducedMotion()
  const t = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const a = Animated.timing(t, { toValue: 1, duration: DUR.base, easing: EASE.out, useNativeDriver: NATIVE_DRIVER })
    a.start()
    return () => a.stop()
  }, [])
  const x = t.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 0 : 28, 0] })
  return <Animated.View style={[style, { opacity: t, transform: [{ translateX: x }] }]}>{children}</Animated.View>
}

const HIT = { top: 12, bottom: 12, left: 12, right: 12 }

function makeStyles(C) {
  const card = { backgroundColor: C.surface, borderRadius: 16, borderWidth: 2, borderColor: C.border }
  return StyleSheet.create({
    safe:     { flex: 1, backgroundColor: C.bg },
    topbar:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 48 },
    back:     { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    track:    { flex: 1, flexDirection: 'row', gap: 6, marginHorizontal: 8 },
    segment:  { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.surface2 },
    topRight: { width: 44, alignItems: 'center' },
    link:     { ...T.body, color: C.textMuted },

    reggieRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 12, paddingRight: 20, minHeight: 116 },
    bubble:    { flex: 1 },

    scroll:   { flexGrow: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
    group:    { ...T.small, color: C.textMuted, marginTop: 6, marginBottom: 6 },
    grid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
    exam:     { ...card, flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 58, paddingHorizontal: 10, paddingVertical: 8 },
    examIcon: { fontSize: 22 },
    examName: { ...T.body, flex: 1, fontSize: 14, lineHeight: 18, color: C.text },
    chosen:   { borderColor: C.brand, backgroundColor: C.brandBg },

    date:     { ...card, flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 12 },

    title:    { ...T.h1, color: C.text },
    idea:     { ...T.body, fontSize: 17, lineHeight: 25, color: C.text, marginTop: 8, marginBottom: 16 },
    question: { fontFamily: 'Nunito_800ExtraBold', fontSize: 18, lineHeight: 25, color: C.text, marginBottom: 12 },

    tiers:    { flexDirection: 'row', gap: 10 },
    tier:     { ...card, flex: 1, alignItems: 'center', paddingVertical: 14 },
    blurb:    { ...T.body, color: C.textMuted, marginTop: 12, minHeight: 44 },
    plan:     { ...card, marginTop: 12, paddingHorizontal: 16 },
    planRow:  { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
    planNext: { borderTopWidth: 1, borderTopColor: C.border },

    footer:   { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },
    footLink: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
    fine:     { ...T.small, color: C.textMuted, textAlign: 'center', marginTop: 12 },
  })
}
