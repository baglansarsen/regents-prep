import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import {
  View, Text, TouchableOpacity, ScrollView,
  Animated, StyleSheet, Image, TextInput, Keyboard, ActivityIndicator, Modal,
  useWindowDimensions, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../context/ThemeContext'
import { useAuthContext } from '../context/AuthContext'
import { useProgress } from '../hooks/useProgress'
import { useDailyStreak } from '../hooks/useDailyStreak'
import { useRP } from '../hooks/useRP'
import { useLivesContext } from '../context/LivesContext'
import { useRewardedAd } from '../hooks/useRewardedAd'
import { useQuiz } from '../hooks/useQuiz'
import { useTutor } from '../hooks/useTutor'
import { useSubscription } from '../context/SubscriptionContext'
import { appendMistakes, resolveCorrect } from '../hooks/useMistakes'
import { useDoubleRP } from '../context/DoubleRPContext'
import { usePetContext } from '../context/PetContext'
import { useSpeechContext } from '../context/SpeechContext'
import { T, duoBtn, cardShadow } from '../styles/duo'
import PetWidget from '../components/PetWidget'
import StudyBuddyCompanion from '../components/StudyBuddyCompanion'
import AnimatedReggie from '../motion/AnimatedReggie'
import AiGradeButton from '../components/AiGradeButton'
import LivesRefillGate from '../components/LivesRefillGate'
import EnergyBattery from '../components/EnergyBattery'
import { shouldSpendEnergy } from '../utils/energy'
import { mistakeLabelOf, questionKey } from '../utils/reviewQueue'
import ReadAloudButton from '../components/ReadAloudButton'
import { useStudyTime } from '../hooks/useStudyTime'
import { hapticTick, hapticHeavy } from '../utils/haptics'
import { useFeedback } from '../motion/useFeedback'
import PressableDuo from '../motion/PressableDuo'
import ProgressBar from '../motion/ProgressBar'
import AnswerChoice, { verdictFor } from '../motion/AnswerChoice'
import ReactingReggie from '../motion/ReactingReggie'
import { PETS_ENABLED } from '../config/features'
import { readingMs } from '../components/PathReggie'
import { DIZZY_LINE, quizTips } from '../utils/reggieLines'
import { useReducedMotion } from '../motion/useReducedMotion'
import { logActivity } from '../utils/activityLogger'
import { skipUnlocksKey } from '../utils/storageKeys'
import { getSubjectData } from '../utils/subjectData'
import { getEasier as easierFromPool } from '../content/_shared/difficulty'
import ExamImage from '../components/ExamImage'

const LETTERS = ['A', 'B', 'C', 'D']
const STUCK_MS = 30000
const READING = { x: -1, y: 0.8 }   // Reggie's eye on the question, below and left of him
const LETTER_COLORS = ['#34B3F1', '#7C5CFC', '#FF9600', '#FF5A5F']

const getTutorHint = (q) => {
  if (!q) return null
  if (q.isExtraneousCheck) {
    return "⚠️ Tutor Tip: Check for extraneous roots! Solve the equation, then plug your answers back into the original expression to verify."
  }
  if (q.isCoordinateProof) {
    return "📝 Tutor Tip: Remember to write a final concluding statement linking your calculations to geometric definitions (e.g. parallel slopes, perpendicular lines)."
  }
  if (q.isGeometricProof) {
    return "📝 Tutor Tip: For full credit on proofs, justify each statement with a formal definition, theorem, or postulate."
  }
  if (q.isComplexSimplification) {
    return "i² = -1. Express your final answer in simplest a + bi form."
  }
  if (q.isLiteralEquation) {
    return "🔑 Tutor Tip: Solve the literal equation step-by-step. Keep grouping symbols intact and apply inverse operations."
  }
  if (q.isInequalitySystem) {
    return "⚠️ Tutor Tip: Watch your inequality signs! \"At most\" / \"no more than\" → ≤, \"at least\" / \"minimum\" → ≥. When graphing a system, shade the overlapping region and label it S."
  }
  if (q.isCircleEquation) {
    return "⭕ Tutor Tip: Complete the square for both x and y to write the equation in standard form (x−h)² + (y−k)² = r². Group x-terms and y-terms separately before completing each square."
  }
  if (q.isExponentialRate) {
    return "📈 Tutor Tip: To convert an annual rate r to monthly, use (1+r)^(1/12) − 1. For continuous growth, use A = Pe^(rt). Always identify the time unit of t before plugging in."
  }
  if (q.isTrigModeling) {
    return "〰️ Tutor Tip: Identify the parameters in y = A·sin(Bx + C) + D. |A| = amplitude, period = 2π/B, C/B = phase shift, D = midline. Read the graph carefully for max, min, and period."
  }
  return null
}

// Combo threshold labels
function comboInfo(streak) {
  if (streak >= 10) return { label: `${streak} in a row!`, mult: '×2.0', color: '#FF5A5F' }
  if (streak >= 5)  return { label: `${streak} in a row!`, mult: '×2.0', color: '#FF5A5F' }
  if (streak >= 3)  return { label: `${streak} in a row!`, mult: '×1.5', color: '#FF9600' }
  if (streak >= 2)  return { label: `${streak} in a row!`, mult: '×1.25', color: '#FF9600' }
  return null
}

export default function QuizScreen({ route, navigation }) {
  const { questionSet, topic, subject, lessonIndex, isChallenge, nextUnitTopic, nextLessonMeta, isDailyTrap, isCheckup } = route.params
  const { C } = useTheme()
  const insets = useSafeAreaInsets()
  const { height: screenH } = useWindowDimensions()
  const { user } = useAuthContext()
  const uid = user?.uid

  const { saveResult, isMastered } = useProgress(uid)
  const { rpMultiplier }           = useDoubleRP()
  const { markStudied }          = useDailyStreak(uid)
  const { rp, earnRP, spendRP }  = useRP(uid)
  const { lives, maxLives, nextRefillAt, loseLife, refillLives, grantFullRefill, refillCost } = useLivesContext()
  const { ready: adReady, showAd } = useRewardedAd({ onReward: grantFullRefill })
  const { checkAndEvolve, triggerReaction, updateQuestProgress, getPetMessage, studyBoost, pet } = usePetContext()
  const { say } = useSpeechContext()
  const { isSubscribed, isConfigured, presentPaywall } = useSubscription()
  const feedback = useFeedback()
  const reducedMotion = useReducedMotion()

  const [showBubble,    setShowBubble]    = useState(false)
  const [buddyMessage,  setBuddyMessage]  = useState(null)
  const [petSay,        setPetSay]        = useState(null)   // custom Reggie line (retry / hint)
  const [repeatIntro,   setRepeatIntro]   = useState(false)  // full-screen Reggie before the repeat round
  const [endGateParams, setEndGateParams] = useState(null)   // Results nav params, held while the end-of-lesson refill gate shows

  // Reggie says something in the speech bubble for as long as it takes to read.
  const bubbleTimer = useRef(null)
  const hushReggie = useCallback(() => {
    clearTimeout(bubbleTimer.current)
    setShowBubble(false)
    setPetSay(null)
  }, [])
  const dinoSay = useCallback((msg) => {
    clearTimeout(bubbleTimer.current)
    setPetSay(msg)
    setShowBubble(true)
    bubbleTimer.current = setTimeout(hushReggie, readingMs(msg))
  }, [])
  useEffect(() => () => clearTimeout(bubbleTimer.current), [])

  // ── Study time session tracking ───────────────────────────────────────────
  const sessionSecondsRef = useRef(0)

  // questionKey → mistakeType, collected from the coach during feedback and
  // applied when the queue is written at the end of the lesson. A ref (not
  // state) because nothing renders from it and it must not re-run the quiz.
  const mistakeTypesRef = useRef({})
  const noteMistakeType = useCallback((question, type) => {
    mistakeTypesRef.current[questionKey(question)] = type
  }, [])

  const handleMilestone = useCallback((milestone) => {
    setBuddyMessage(milestone.message)
    triggerReaction(milestone.reaction)
    studyBoost?.()
  }, [triggerReaction, studyBoost])

  const { startSession, endSession } = useStudyTime(uid, earnRP, handleMilestone)

  useEffect(() => {
    startSession('quiz')
    return () => {
      const { seconds } = endSession()
      sessionSecondsRef.current = seconds
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Adaptive confidence loop: when a math student struggles, the quiz can splice
  // in easier questions from this topic. Only math subjects expose getEasyPool;
  // others get an empty pool (→ getEasier=null → no injection). Skipped in
  // challenges and the checkup (the checkup already passes topic: null, so
  // this is currently a no-op for it too — kept explicit against future change).
  const easyPool = useMemo(() => {
    const sd = getSubjectData(subject)
    return (!isChallenge && !isCheckup && topic && typeof sd.getEasyPool === 'function') ? sd.getEasyPool(topic) : []
  }, [subject, topic, isChallenge, isCheckup])
  const getEasier = useCallback(
    (n, exclude) => easierFromPool(easyPool, n, exclude),
    [easyPool],
  )

  const {
    currentQuestion, isWritten, index, total, score, streak, bestStreak,
    selected, lastEarned, phase, results, struggleMode,
    select, check, submitWritten, next: nextQuestion,
    eliminated, hintUsed, takeHint,
    inRepeat, repeatTotal, repeatIndex,
  } = useQuiz(questionSet, {
    hint: !isChallenge && !isCheckup,
    repeat: !isChallenge && !isDailyTrap && !isCheckup,   // trap and checkup are one-shot — no repeat round
    getEasier: easyPool.length && !isDailyTrap ? getEasier : null,
  })

  // ── Reggie in the top bar: a tap gets a tip ─────────────
  // The challenge and the checkup measure what a student knows, so no tips there.
  const tips    = useMemo(() => (isChallenge || isCheckup ? [] : quizTips(subject, topic, lessonIndex)), [subject, topic, lessonIndex, isChallenge, isCheckup])
  const nextTip = useRef(0)
  const tapReggie = (kind) => {
    if (kind === 'dizzy') dinoSay(DIZZY_LINE)
    else if (tips.length) dinoSay(tips[nextTip.current++ % tips.length])
    else dinoSay('No tip for this one. Read it twice, then rule out what can’t be right.')
  }

  // A tip is for the question on screen: it goes once that is answered.
  useEffect(() => { if (phase !== 'answering') hushReggie() }, [phase])

  // No answer picked for a while → he starts thinking too, and once per lesson
  // mentions that he has tips. Nothing is timed or taken away.
  const [stuck, setStuck] = useState(false)
  const offeredTip = useRef(false)
  useEffect(() => {
    setStuck(false)
    if (phase !== 'answering' || selected !== null || isWritten) return
    const timer = setTimeout(() => {
      setStuck(true)
      if (tips.length && !offeredTip.current) {
        offeredTip.current = true
        dinoSay('Stuck? Tap me for a tip.')
      }
    }, STUCK_MS)
    return () => clearTimeout(timer)
  }, [index, inRepeat, repeatIndex, phase, selected, isWritten])

  const scrollRef  = useRef(null)
  const slideAnim  = useRef(new Animated.Value(300)).current
  const pulseAnim  = useRef(new Animated.Value(1)).current
  const comboAnim  = useRef(new Animated.Value(0)).current

  // Pet animation: bounce up on correct, shake left-right on incorrect
  const petBounceY = useRef(new Animated.Value(0)).current
  const petShakeX  = useRef(new Animated.Value(0)).current
  const petScale   = useRef(new Animated.Value(1)).current

  function animatePetCorrect() {
    if (reducedMotion || !PETS_ENABLED) return   // Reggie reacts in the feedback panel
    Animated.sequence([
      Animated.spring(petBounceY, { toValue: -14, useNativeDriver: true, tension: 400, friction: 6 }),
      Animated.spring(petBounceY, { toValue: -6,  useNativeDriver: true, tension: 300, friction: 5 }),
      Animated.spring(petBounceY, { toValue: -11, useNativeDriver: true, tension: 400, friction: 6 }),
      Animated.spring(petBounceY, { toValue: 0,   useNativeDriver: true, tension: 200, friction: 8 }),
    ]).start()
    Animated.sequence([
      Animated.spring(petScale, { toValue: 1.25, useNativeDriver: true, tension: 400, friction: 5 }),
      Animated.spring(petScale, { toValue: 1.0,  useNativeDriver: true, tension: 200, friction: 8 }),
    ]).start()
  }

  function animatePetIncorrect() {
    if (reducedMotion || !PETS_ENABLED) return
    Animated.sequence([
      Animated.timing(petShakeX, { toValue:  8, duration: 50, useNativeDriver: true }),
      Animated.timing(petShakeX, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(petShakeX, { toValue:  6, duration: 50, useNativeDriver: true }),
      Animated.timing(petShakeX, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(petShakeX, { toValue:  3, duration: 50, useNativeDriver: true }),
      Animated.timing(petShakeX, { toValue:  0, duration: 50, useNativeDriver: true }),
    ]).start()
    Animated.sequence([
      Animated.spring(petScale, { toValue: 0.85, useNativeDriver: true, tension: 400, friction: 5 }),
      Animated.spring(petScale, { toValue: 1.0,  useNativeDriver: true, tension: 200, friction: 8 }),
    ]).start()
  }

  // (Out of hearts shows a non-blocking banner mid-lesson + a refill gate at the
  //  end — see the LivesRefillGate render and the phase==='done' effect.)

  // Encourage when the adaptive loop kicks in (struggle → easier questions).
  useEffect(() => {
    if (struggleMode) dinoSay("Confidence round — let's rebuild with easier wins 💪")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [struggleMode])

  // ── Feedback panel slide ──────────────────────────────────────────────────
  useEffect(() => {
    if (phase === 'feedback') {
      // Reduce Motion: the panel appears in place instead of sliding 300pt.
      if (reducedMotion) slideAnim.setValue(0)
      else Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 100, friction: 10 }).start()
    } else {
      slideAnim.setValue(300)
    }
  }, [phase])

  // ── Combo badge pop animation ─────────────────────────────────────────────
  useEffect(() => {
    if (phase === 'feedback' && streak >= 2) {
      if (streak === 5 || streak === 10) hapticHeavy()   // combo milestones land harder
      comboAnim.setValue(reducedMotion ? 1 : 0)   // Reduce Motion: badge just appears
      if (!reducedMotion) Animated.spring(comboAnim, {
        toValue: 1, useNativeDriver: true, tension: 200, friction: 7,
      }).start()
    } else {
      comboAnim.setValue(0)
    }
  }, [phase, streak])

  // ── Lose life + pet reaction on wrong/right answer ────────────────────────
  // A timeout is a failed question too — it breaks the streak and is logged as
  // a mistake, so it must also cost a life (otherwise walking away is "free").
  useEffect(() => {
    if (phase === 'feedback' && selected !== null) {
      const correctIdx = currentQuestion?.correct ?? currentQuestion?.correctIndex
      const wasCorrect = selected === correctIdx
      if (wasCorrect) {
        feedback.correct()
        triggerReaction('cheer')
        animatePetCorrect()
      } else {
        feedback.wrong()
        // Misses are free during the repeat round, the adaptive confidence
        // round, the Daily Trap, and the cold-start checkup — see
        // shouldSpendEnergy for the policy.
        if (shouldSpendEnergy({ inRepeat, struggleMode, isDailyTrap, isCheckup })) loseLife()
        triggerReaction('sad')
        animatePetIncorrect()
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // ── Entering the end-of-lesson repeat round → full-screen Reggie cue ──────
  useEffect(() => {
    if (inRepeat) setRepeatIntro(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inRepeat])

  // ── Card pulse on new question ────────────────────────────────────────────
  useEffect(() => {
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.02, duration: 80, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start()
  }, [index])

  // ── Quiz done: award RP with combo bonus ──────────────────────────────────
  useEffect(() => {
    if (phase === 'done') {
      // The open-ended capstone is a non-graded reflection — exclude it from
      // every scoring computation (%, mastery, mistakes, results total) so it
      // never drags the lesson score down or re-enters Mistakes Practice.
      const graded     = results.filter((r) => !r.written)
      const hasGraded  = graded.length > 0
      const gradedTotal = graded.length
      const correct    = graded.filter((r) => r.correct).length
      const mistakes   = gradedTotal - correct
      // No gradeable (MC) questions → a reflection-only lesson. Don't fabricate
      // a 0% (which would read "0/1" and wrongly count as a failed attempt).
      const pct        = hasGraded ? Math.round((correct / gradedTotal) * 100) : 0
      // `score` already bakes in speed + streak multipliers, so it IS the RP.
      const rpEarned   = Math.round(score * rpMultiplier)
      const doubleRP   = rpMultiplier > 1

      // First-time mastery = consistency rule flips from false → true with this
      // attempt included (isMastered = 85%+ on 2 of the last 3 attempts).
      const firstMastery = hasGraded && !!topic && isMastered(topic, subject, pct) && !isMastered(topic, subject)

      // Challenge passed with ≤3 mistakes → unlock next unit immediately
      const challengeUnlocked = isChallenge && !!nextUnitTopic && mistakes <= 3
      if (challengeUnlocked) {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default
        const key = skipUnlocksKey(subject)
        AsyncStorage.getItem(key).then((val) => {
          const arr = val ? JSON.parse(val) : []
          if (!arr.includes(nextUnitTopic)) {
            arr.push(nextUnitTopic)
            return AsyncStorage.setItem(key, JSON.stringify(arr))
          }
        }).catch(() => {})
      }

      // Smart Review: queue genuinely-wrong answers AND hint-recovered ones.
      // A hint-recovered answer counts as correct for the SCORE (so it doesn't
      // read 0/N), but a hinted answer is shaky mastery — it still belongs in
      // Smart Review so it resurfaces. (graded only, so the choice-less written
      // question is never re-queued into a MC-only mode.)
      // Carry any coach classification onto the queued entry, so Smart Review
      // can say *how* it went wrong rather than only that it did.
      const wrongQs = graded
        .filter((r) => !r.correct || r.recovered)
        .map((r) => {
          const type = mistakeTypesRef.current[questionKey(r.question)]
          return type ? { ...r.question, mistakeType: type } : r.question
        })
      appendMistakes(wrongQs, subject)
      // Self-clearing review queue: a clean (un-hinted) correct answer advances/
      // retires the item; hint-recovered answers are NOT resolved away.
      const correctQs = graded.filter((r) => r.correct && !r.recovered).map((r) => r.question)
      resolveCorrect(correctQs, subject)

      if (hasGraded) saveResult({ topic, score, total: gradedTotal, correct, pct, subject, lessonIndex })

      // Clear the Level 0 remediation flag once the student completes any basic-math lesson
      if (subject === 'basic-math' && uid) {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default
        AsyncStorage.removeItem(`@needsLevel0_v1_${uid}`).catch(() => {})
      }

      markStudied()
      // Evolve against the authoritative post-award total, not the stale `xp` state
      earnRP(rpEarned).then((newTotal) => checkAndEvolve(newTotal ?? rp + rpEarned))

      // Log quiz completion activity
      logActivity(uid, 'quiz_complete', `Completed quiz: ${topic ?? subject} (${pct}%)`, {
        topic, subject, pct, correct, total: gradedTotal, rpEarned, mastered: firstMastery, challenge: isChallenge,
      })

      if (challengeUnlocked)   { triggerReaction('cheer');        say(`⚡ Challenge passed! Next unit unlocked 🔓`) }
      else if (pct === 100)    { triggerReaction('cheer');        say(`Perfect score! +${rpEarned} ⭐ You're incredible 🎉`) }
      else if (pct >= 85)      { triggerReaction('happy_dance');  say(`+${rpEarned} ⭐ RP! Really solid work 🌟`) }
      else if (pct <= 30)      { triggerReaction('sympathetic');  say('Tough one. Review those and try again 💪') }
      else                     { triggerReaction('root_for_you'); say(`+${rpEarned} ⭐ You're on a roll!`) }
      // Quest progress — award the daily-quest RP when one completes. Only the
      // call matching the active quest returns { rp }, and the hook's alreadyDone
      // guard pays it out once, so awarding from each result is safe (no double-grant).
      const awardQuest = (r) => { if (r?.rp) earnRP(r.rp) }
      updateQuestProgress('answer_correct', correct).then(awardQuest)
      updateQuestProgress('complete_quiz', 1, { topic }).then(awardQuest)   // topic lets smart topic-quests match
      if (route.params?.isMistakesPractice) updateQuestProgress('complete_mistakes').then(awardQuest)
      const { seconds: sessionSecs } = endSession()
      const resultsParams = {
        score, total: gradedTotal, results, bestStreak, topic, subject,
        rpEarned, doubleRP, firstMastery, masteredTopic: topic ?? null,
        lessonIndex, challengeUnlocked, unlockedTopic: nextUnitTopic ?? null,
        nextLessonMeta: nextLessonMeta ?? null,
        sessionTime: sessionSecs,
        isDailyTrap: !!isDailyTrap,
      }
      // Finished the lesson at 0 hearts (free users): let them see the refill
      // gate before moving on, so they can ad/refill and keep going. The gate is
      // dismissable — dismissing just proceeds to Results. The cold-start
      // checkup never spends energy (see shouldSpendEnergy), so it never
      // triggers this gate either, even if lives happened to be at 0 already.
      if (lives === 0 && !isSubscribed && !isCheckup) {
        setEndGateParams(resultsParams)
      } else {
        navigation.replace('Results', resultsParams)
      }
    }
  }, [phase])

  // End-gate: once a refill lands (ad or RP → lives > 0), proceed to Results.
  useEffect(() => {
    if (endGateParams && lives > 0) {
      const p = endGateParams
      setEndGateParams(null)
      navigation.replace('Results', p)
    }
  }, [endGateParams, lives])

  if (!currentQuestion) return null

  const correctIdx  = currentQuestion.correct ?? currentQuestion.correctIndex
  const isCorrect   = selected !== null && selected === correctIdx
  const correctText = currentQuestion.choices?.[correctIdx] ?? ''
  const combo       = isCorrect ? comboInfo(streak) : null
  const s           = makeStyles(C, insets)

  function choiceStyle(idx) {
    if (phase === 'answering') {
      // Crossed-out (hint or first-wrong) choices show wrong + dimmed and are disabled.
      if (eliminated?.includes(idx)) return [s.choice, s.choiceWrong, s.choiceDim]
      return [s.choice, selected === idx && s.choiceSelected]
    }
    if (idx === correctIdx) return [s.choice, s.choiceCorrect]
    if (idx === selected && idx !== correctIdx) return [s.choice, s.choiceWrong]
    return [s.choice, s.choiceDim]
  }

  function letterBgColor(idx) {
    if (phase === 'answering') {
      if (eliminated?.includes(idx)) return C.wrong
      return selected === idx ? C.brand : LETTER_COLORS[idx]
    }
    if (idx === correctIdx) return C.correct
    if (idx === selected)   return C.wrong
    return LETTER_COLORS[idx]
  }

  return (
    <View style={s.root}>
      {/* Full-screen Reggie intro before the end-of-lesson repeat round */}
      <Modal visible={repeatIntro} transparent animationType="fade" onRequestClose={() => setRepeatIntro(false)}>
        <View style={s.repeatIntroBackdrop}>
          <AnimatedReggie size={180} pose="encourage" />
          <Text style={s.repeatIntroTitle}>Let's fix those mistakes!</Text>
          <Text style={s.repeatIntroSub}>
            We'll go back through the {repeatTotal === 1 ? 'one you missed' : `${repeatTotal} you missed`} — one more try each.
          </Text>
          <TouchableOpacity
            style={s.repeatIntroBtn}
            onPress={() => setRepeatIntro(false)}
            activeOpacity={0.85}
          >
            <Text style={[T.btn, { color: '#fff' }]}>Let's go! 🦕</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <SafeAreaView style={s.safe} edges={[]}>
       <KeyboardAvoidingView
         style={{ flex: 1 }}
         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
       >
        {/* ── Top row ── */}
        <View style={s.topRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.closeBtn}>
            <Text style={s.closeBtnText}>✕</Text>
          </TouchableOpacity>

          <View style={s.progressWrap}>
            <ProgressBar
              progress={inRepeat ? (repeatTotal ? repeatIndex / repeatTotal : 0) : (total ? index / total : 0)}
              color={C.brand}
              trackColor={C.surface2}
              sheenKey={score}
              glow={streak >= 3}
            />
            <View style={s.energyRow}>
              <EnergyBattery
                lives={lives}
                maxLives={maxLives}
                unlimited={isSubscribed}
                C={C}
                size="compact"
                showLabel={false}
              />
            </View>
          </View>

          {/* Pet + score side-by-side */}
          <View style={s.topRightCol}>
            <Animated.View style={{
              transform: [
                { translateY: petBounceY },
                { translateX: petShakeX },
                { scale: petScale },
              ],
            }}>
              {PETS_ENABLED ? (
                <TouchableOpacity
                  onPress={() => { setShowBubble(true); setTimeout(() => setShowBubble(false), 2200) }}
                  activeOpacity={0.85}
                >
                  <PetWidget mini size={44} />
                </TouchableOpacity>
              ) : (
                <AnimatedReggie
                  size={48}
                  breathe={false}
                  pose={stuck ? 'think' : 'idle'}
                  look={READING}
                  saying={showBubble ? petSay : null}
                  onPress={tapReggie}
                  accessibilityHint={tips.length ? 'Gives a tip' : undefined}
                />
              )}
            </Animated.View>
            <View style={s.scoreChip}>
              <Text style={[T.body, { color: C.warn }]}>⭐ {score}</Text>
              {streak >= 2 && (
                <Text style={[T.small, { color: '#FF9600', marginLeft: 4 }]}>🔥{streak}</Text>
              )}
            </View>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {inRepeat && (
            <View style={s.repeatBanner}>
              <Text style={s.repeatBannerText}>🦕  Reviewing your misses — get each one right to finish</Text>
            </View>
          )}
          {struggleMode && !inRepeat && (
            <View style={s.confidenceBanner}>
              <Text style={s.confidenceBannerText}>💪  Confidence round — let's rebuild with easier wins</Text>
            </View>
          )}
          <Animated.View style={[s.questionCard, cardShadow(C.shadow), { transform: [{ scale: pulseAnim }] }]}>
            {currentQuestion.original ? (
              <Text style={[T.small, { color: C.textMuted, marginBottom: 8 }]}>Practice question, not from a past exam</Text>
            ) : null}
            {currentQuestion.context ? (
              <Text style={[T.small, { color: C.textMuted, marginBottom: 8, fontStyle: 'italic', lineHeight: 18 }]}>
                {currentQuestion.context}
              </Text>
            ) : null}
            {currentQuestion.image ? (
              <ExamImage path={currentQuestion.image} style={s.questionImage} />
            ) : null}
            <Text style={[T.h3, { color: C.text, lineHeight: 26 }]}>{currentQuestion.text}</Text>
            <ReadAloudButton
              C={C}
              style={{ marginTop: 12 }}
              text={[currentQuestion.context, currentQuestion.text].filter(Boolean).join('. ')}
            />
            {(() => { const hint = getTutorHint(currentQuestion); return hint && phase === 'answering' && (
              <View style={s.tutorHintBox}>
                <Text style={s.tutorHintText}>{hint}</Text>
              </View>
            ); })()}
          </Animated.View>

          {isWritten ? (
            <WrittenAnswerBlock
              key={index}
              question={currentQuestion}
              C={C}
              s={s}
              subject={subject}
              isSubscribed={isSubscribed}
              isConfigured={isConfigured}
              onUpgrade={presentPaywall}
              onSubmit={(gotIt) => { submitWritten({ gotIt }); nextQuestion() }}
              onFocusInput={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150)}
              isLast={index + 1 === total}
            />
          ) : (
            <View style={s.choices}>
              {/* 50/50 hint — Reggie crosses out two wrong choices (lessons only) */}
              {phase === 'answering' && !isChallenge && !isCheckup && !hintUsed && (currentQuestion.choices?.length ?? 0) > 2 && (
                <TouchableOpacity
                  style={s.hintBtn}
                  onPress={() => { takeHint(); dinoSay('Here, I crossed two out! 🦕') }}
                  activeOpacity={0.85}
                >
                  <Text style={s.hintText}>💡 Hint — cross out two</Text>
                </TouchableOpacity>
              )}
              {currentQuestion.choices.map((choice, idx) => (
                <AnswerChoice
                  key={`${index}-${idx}`}
                  selected={phase === 'answering' && selected === idx}
                  verdict={verdictFor(idx, { phase, selected, correctIdx })}
                >
                <TouchableOpacity
                  style={choiceStyle(idx)}
                  onPress={() => { if (phase !== 'answering' || eliminated?.includes(idx)) return; hapticTick(); select(idx) }}
                  activeOpacity={0.75}
                  disabled={phase !== 'answering' || eliminated?.includes(idx)}
                >
                  <View style={[s.letterBadge, { backgroundColor: letterBgColor(idx) }]}>
                    <Text style={s.letterText}>{LETTERS[idx]}</Text>
                  </View>
                  <Text style={[T.body, { flex: 1, color: C.text }]}>{choice}</Text>
                </TouchableOpacity>
                </AnswerChoice>
              ))}

              {/* Tap-to-confirm: a choice highlights on tap; CHECK submits it. */}
              {phase === 'answering' && (
                <PressableDuo
                  color={C.brand}
                  darkColor={C.brandDark}
                  style={{ marginTop: 6 }}
                  onPress={() => {
                    if (selected == null) return
                    check()
                  }}
                  disabled={selected == null}
                >
                  <Text style={[T.btn, { color: '#fff' }]}>CHECK</Text>
                </PressableDuo>
              )}
            </View>
          )}

          <View style={{ height: 200 }} />
        </ScrollView>
       </KeyboardAvoidingView>
      </SafeAreaView>

      {/* ── Slide-up feedback panel ── */}
      {phase === 'feedback' && (
        <Animated.View
          style={[
            s.feedbackPanel,
            {
              backgroundColor: isCorrect ? C.correctBg : C.wrongBg,
              borderTopColor:  isCorrect ? C.brand     : C.wrong,
              transform: [{ translateY: slideAnim }],
              paddingBottom: insets.bottom + 16,
              // Cap the panel so a long explanation/tutor answer can't grow past
              // the top of the screen; the content scrolls inside instead.
              maxHeight: screenH * 0.82,
            },
          ]}
        >
          {/* Scrollable region: result + explanation + tutor. Keeps the panel
              bounded (maxHeight above) so long content scrolls here while the
              CONTINUE button stays pinned below. */}
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ paddingBottom: 4 }}
            showsVerticalScrollIndicator
            keyboardShouldPersistTaps="handled"
          >
          {/* Header row: Reggie reacts + result + combo badge */}
          <View style={s.feedbackHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <ReactingReggie
                key={`reggie-${index}-${repeatIndex}`}
                size={64}
                breathe={false}
                // Five in a row earns the cap toss; after a miss he turns to the explanation.
                pose={!isCorrect ? 'oops' : streak >= 5 ? 'celebrate' : 'encourage'}
                settleTo={isCorrect ? 'encourage' : 'think'}
              />
              <Text style={[T.h2, { color: isCorrect ? C.correct : C.wrong }]}>
                {isCorrect ? '🎉 Correct!' : '❌ Incorrect'}
              </Text>
            </View>

            {/* 🔥 Combo badge */}
            {combo && (
              <Animated.View
                style={[
                  s.comboBadge,
                  { backgroundColor: combo.color + '22',
                    borderColor: combo.color + '55',
                    transform: [
                      { scale: comboAnim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.5, 1.15, 1] }) },
                    ],
                    opacity: comboAnim,
                  },
                ]}
              >
                <Text style={[T.label, { color: combo.color, textTransform: 'none', letterSpacing: 0 }]}>
                  🔥 {combo.label}
                </Text>
                <Text style={[T.label, { color: combo.color, marginLeft: 4 }]}>
                  {combo.mult}
                </Text>
              </Animated.View>
            )}
          </View>

          {!isCorrect && correctText ? (
            <Text style={[T.body, { color: C.wrong, marginBottom: 8, marginTop: 2 }]}>
              Correct answer: {correctText}
            </Text>
          ) : null}
          {(currentQuestion.explanation || currentQuestion.diveDeep || selected !== null) ? (
            <UnderstandThisBlock
              question={currentQuestion}
              isCorrect={isCorrect}
              selected={selected}
              correctIdx={correctIdx}
              say={say}
              C={C}
              isSubscribed={isSubscribed}
              isConfigured={isConfigured}
              onUpgrade={presentPaywall}
              onMistakeTyped={noteMistakeType}
            />
          ) : <View style={{ height: 16 }} />}
          </ScrollView>

          <PressableDuo
            color={isCorrect ? C.brand : C.wrong}
            darkColor={isCorrect ? C.brandDark : C.wrongDark}
            style={{ marginTop: 12 }}
            onPress={nextQuestion}
          >
            <Text style={[T.btn, { color: '#fff' }]}>
              {index + 1 === total ? 'SEE RESULTS' : 'CONTINUE'}
            </Text>
          </PressableDuo>
        </Animated.View>
      )}

      {/* Speech bubble from top-bar pet tap; it can cover the question, so a tap closes it */}
      {showBubble && (
        <TouchableOpacity style={[s.bubble, { backgroundColor: C.surface }]} onPress={hushReggie} activeOpacity={0.85} accessibilityHint="Closes this message">
          <Text style={[s.bubbleText, { color: C.text }]} accessibilityLiveRegion="polite">{petSay ?? getPetMessage() ?? 'You got this! 💪'}</Text>
        </TouchableOpacity>
      )}

      {/* ── Out of energy: a non-blocking banner during the lesson. The student
            finishes uninterrupted (wrong answers already cost nothing at 0); the
            recharge gate appears at the end (endGateParams) instead of blocking. ── */}
      {lives === 0 && !isSubscribed && phase !== 'done' && !endGateParams && (
        <View style={[s.outOfHeartsBanner, { backgroundColor: C.wrongBg, borderColor: C.wrong + '55' }]} pointerEvents="none">
          <Text style={[T.label, { color: C.wrong, textTransform: 'none', letterSpacing: 0 }]}>
            🪫 Out of energy — finish this lesson, then recharge to keep going
          </Text>
        </View>
      )}

      {/* ── End-of-lesson refill gate — shown after finishing at 0 hearts ── */}
      {endGateParams && (
        <LivesRefillGate
          C={C}
          context="end"
          nextRefillAt={nextRefillAt}
          adReady={adReady}
          onWatchAd={showAd}
          onRefill={async () => {
            const ok = await refillLives(spendRP)
            if (!ok) Alert.alert('Not enough RP', `You need ${refillCost} RP to recharge. Keep studying to earn more!`)
          }}
          showPremium={isConfigured && !isSubscribed}
          onGoPremium={presentPaywall}
          onDismiss={() => { const p = endGateParams; setEndGateParams(null); navigation.replace('Results', p) }}
        />
      )}
    </View>
  )
}

// ── "Understand this" — one surface that layers the authored explanation,
// the free Dive Deeper expandable, and the premium AI Coach. Shown on BOTH
// correct and incorrect; the coach adapts: "Why was I wrong?" (mistake mode)
// vs "Go deeper on this concept" (concept mode). ────────────────────────────────
// The Socratic ladder, in reveal order. The tutor returns all of these at once;
// the student climbs only as far as they need.
const COACH_RUNGS = [
  { key: 'nudge',       label: 'NUDGE',            icon: '💭' },
  { key: 'method',      label: 'HOW TO APPROACH',  icon: '🧭' },
  { key: 'firstStep',   label: 'FIRST STEP',       icon: '👣' },
  { key: 'explanation', label: 'FULL EXPLANATION', icon: '💡' },
]

// Rungs a free student gets: the nudge and the method — the two that teach
// without handing over the answer. A ladder nobody can start isn't a ladder,
// and a student who can be unstuck by a hint shouldn't need a subscription to
// get one. The worked first step and the full explanation stay premium.
const FREE_RUNGS = 2

function UnderstandThisBlock({ question, isCorrect, selected, correctIdx, say, C, isSubscribed, isConfigured, onUpgrade, coach = true, onMistakeTyped }) {
  const [showDeep, setShowDeep] = useState(false)
  const [revealed, setRevealed] = useState(1)   // rungs shown; 1 = nudge only
  const { loading, data, error, explain } = useTutor()

  const hasExplain = !!question.explanation
  const coachLabel = isCorrect ? '🔍 Go deeper on this concept' : '🤔 Why was I wrong?'

  // Only rungs the response actually carries — a result cached before the
  // ladder shipped has no firstStep, and an empty rung would strand the student.
  const allRungs = COACH_RUNGS.filter((r) => !!data?.[r.key])
  const rungs = isSubscribed ? allRungs : allRungs.slice(0, FREE_RUNGS)
  // Only a genuine wall — not "there was nothing more to show anyway".
  const atFreeLimit = !isSubscribed && revealed >= rungs.length && allRungs.length > rungs.length
  const mistake = mistakeLabelOf(data?.mistakeType)

  const askCoach = async () => {
    const res = isCorrect
      ? await explain(question, correctIdx, { mode: 'concept' })
      : await explain(question, selected)
    setRevealed(1)
    // Hand the classification up so the miss files under a type in Smart Review.
    if (res?.mistakeType) onMistakeTyped?.(question, res.mistakeType)
    if (res?.nudge) say(`🤔 ${res.nudge}`)
    else if (!res) say('Hmm, I couldn’t load that explanation — try again in a moment.')
  }

  return (
    <View style={{
      marginVertical: 4, marginBottom: 12, padding: 16, borderRadius: 16,
      backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.brand + '40',
      borderLeftWidth: 4, borderLeftColor: C.brand, gap: 10,
    }}>
      <Text style={[T.label, { color: C.brand, fontSize: 12, letterSpacing: 1 }]}>UNDERSTAND THIS</Text>

      {/* Authored explanation (always, if present) */}
      {hasExplain ? (
        <Text style={[T.small, { color: C.textMuted, lineHeight: 20 }]}>{question.explanation}</Text>
      ) : null}

      {/* Dive Deeper — free, authored */}
      {question.diveDeep ? (
        showDeep ? (
          <View style={{ backgroundColor: C.bg, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.brand + '40' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 16 }}>🔍</Text>
                <Text style={[T.label, { color: C.brand, fontSize: 12, letterSpacing: 1 }]}>DIVE DEEPER</Text>
              </View>
              <TouchableOpacity onPress={() => setShowDeep(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={{ fontSize: 16, color: C.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={[T.body, { color: C.text, lineHeight: 23, fontSize: 15 }]}>{question.diveDeep}</Text>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => setShowDeep(true)}
            activeOpacity={0.75}
            style={{
              alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6,
              borderWidth: 1, borderColor: C.brand + '55', backgroundColor: C.brand + '18',
              borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
            }}
          >
            <Text style={{ fontSize: 14 }}>🔍</Text>
            <Text style={[T.label, { color: C.brand, textTransform: 'none', letterSpacing: 0, fontSize: 13 }]}>Dive Deeper</Text>
          </TouchableOpacity>
        )
      ) : null}

      {/* AI Coach — open to everyone; the ladder is what's metered. Free
          students climb the nudge and the method, then hit the upsell for the
          worked first step and the full explanation. One call serves the whole
          ladder either way, so upgrading reveals what's already loaded.
          Suppressed for the written capstone, which has its own AiGradeButton. */}
      {!coach ? null : data ? (
        <View style={{ padding: 12, borderRadius: 12, backgroundColor: C.bg, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[T.label, { color: C.brand }]}>🤔 Coach</Text>
            {mistake ? (
              <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 4,
                backgroundColor: C.brand + '18', borderRadius: 8,
                paddingHorizontal: 8, paddingVertical: 3,
              }}>
                <Text style={{ fontSize: 11 }}>{mistake.icon}</Text>
                <Text style={[T.label, { color: C.brand, fontSize: 11, letterSpacing: 0 }]}>{mistake.label}</Text>
              </View>
            ) : null}
          </View>

          {/* One rung at a time — the student stops as soon as they can finish
              it themselves. Every rung is already in `data`; advancing is free. */}
          {rungs.slice(0, revealed).map((r) => (
            <View key={r.key} style={{ gap: 3 }}>
              <Text style={[T.label, { color: C.textDim, fontSize: 11, letterSpacing: 1 }]}>
                {r.icon}  {r.label}
              </Text>
              <Text style={[T.body, { color: C.text, lineHeight: 22 }]}>{data[r.key]}</Text>
            </View>
          ))}

          {atFreeLimit ? (
            // Free students get the two rungs that teach without giving the
            // answer away; the worked first step and full explanation are the
            // upsell. The remaining rungs are already in `data` — we simply
            // don't render them, so unlocking costs no extra call.
            <TouchableOpacity
              onPress={() => {
                if (isConfigured && onUpgrade) onUpgrade()
                else say('💜 The full explanation is a Premium feature — unlock Premium in your Profile.')
              }}
              activeOpacity={0.85}
              style={{
                paddingVertical: 11, borderRadius: 12, borderWidth: 1.5, borderColor: C.purple,
                alignItems: 'center', backgroundColor: C.purple + '12',
              }}
            >
              <Text style={[T.btn, { color: C.purple, fontSize: 14 }]}>
                💜 Unlock the first step + full explanation
              </Text>
            </TouchableOpacity>
          ) : revealed < rungs.length ? (
            <TouchableOpacity
              onPress={() => setRevealed((n) => n + 1)}
              activeOpacity={0.75}
              style={{
                alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6,
                borderWidth: 1, borderColor: C.brand + '55', backgroundColor: C.brand + '18',
                borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7,
              }}
            >
              <Text style={[T.label, { color: C.brand, textTransform: 'none', letterSpacing: 0, fontSize: 13 }]}>
                {/* Name the rung the tap actually reveals — for a free student
                    the last available rung is the method, not the answer. */}
                {rungs[revealed]?.key === 'explanation'
                  ? 'Show me the full explanation'
                  : 'Still stuck — more help'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <TouchableOpacity
          onPress={askCoach}
          disabled={loading}
          style={{
            paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: C.brand,
            alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading && <ActivityIndicator size="small" color={C.brand} />}
          <Text style={[T.btn, { color: C.brand }]}>
            {loading ? 'Thinking…' : error ? 'Try again' : coachLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

// ── Open-ended capstone: write → reveal model answer → self-assess ────────────
function WrittenAnswerBlock({ question, C, s, subject, isSubscribed, isConfigured, onUpgrade, onSubmit, onFocusInput, isLast }) {
  const [text, setText]         = useState('')
  const [revealed, setRevealed] = useState(false)
  const [graded, setGraded]     = useState(null)

  function reveal() {
    Keyboard.dismiss()
    setRevealed(true)
  }

  return (
    <View style={s.written}>
      {!revealed ? (
        <>
          <Text style={[T.label, { color: C.textMuted, textTransform: 'none', letterSpacing: 0, marginBottom: 8 }]}>
            ✍️ Write your answer, then reveal the model answer to check yourself.
          </Text>
          <TextInput
            style={[s.writtenInput, { color: C.text, borderColor: C.border, backgroundColor: C.surface }]}
            multiline
            placeholder="Type your answer here…"
            placeholderTextColor={C.textMuted}
            value={text}
            onChangeText={setText}
            onFocus={onFocusInput}
            textAlignVertical="top"
          />
          <Text style={[T.small, { color: C.textMuted, marginTop: 6 }]}>
            🎤 Tip: tap the mic on your keyboard to speak your answer.
          </Text>
          <TouchableOpacity
            style={duoBtn(C.brand, C.brandDark, { marginTop: 14 })}
            onPress={reveal}
            activeOpacity={0.85}
          >
            <Text style={[T.btn, { color: '#fff' }]}>🔍 Reveal Model Answer</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Student's own answer, for side-by-side comparison */}
          {text.trim() ? (
            <View style={[s.writtenYourAnswer, { backgroundColor: C.surface2, borderColor: C.border }]}>
              <Text style={[T.label, { color: C.textMuted, textTransform: 'none', letterSpacing: 0, marginBottom: 4 }]}>
                Your answer
              </Text>
              <Text style={[T.body, { color: C.text, lineHeight: 22 }]}>{text.trim()}</Text>
            </View>
          ) : null}

          {/* Model answer */}
          <View style={[s.writtenModel, { backgroundColor: C.correctBg, borderColor: C.brand + '55', borderLeftColor: C.brand }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Text style={{ fontSize: 16 }}>✅</Text>
              <Text style={[T.label, { color: C.brand, fontSize: 13, letterSpacing: 1 }]}>MODEL ANSWER</Text>
            </View>
            <Text style={[T.body, { color: C.text, lineHeight: 23 }]}>{question.modelAnswer}</Text>
          </View>

          {/* Reuse explanation + Dive Deeper (no AI coach — the written block
              has its own AiGradeButton below). */}
          {(question.explanation || question.diveDeep) ? (
            <UnderstandThisBlock question={question} C={C} coach={false} />
          ) : null}

          {isSubscribed ? (
            /* Premium: AI grades the answer against the model answer. */
            <>
              <Text style={[T.h3, { color: C.text, marginTop: 4, marginBottom: 4 }]}>Grade your answer</Text>
              <AiGradeButton
                question={question}
                studentAnswer={text}
                subject={subject}
                isSubscribed
                isConfigured={isConfigured}
                onUpgrade={onUpgrade}
                onGraded={setGraded}
                C={C}
              />
              {graded ? (
                <TouchableOpacity
                  style={duoBtn(C.brand, C.brandDark, { marginTop: 14 })}
                  onPress={() => onSubmit(graded.verdict !== 'incorrect')}
                  activeOpacity={0.85}
                >
                  <Text style={[T.btn, { color: '#fff' }]}>
                    {isLast ? 'SEE RESULTS' : 'CONTINUE'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => onSubmit(false)} style={{ marginTop: 14, alignItems: 'center' }}>
                  <Text style={[T.small, { color: C.textMuted }]}>Continue without grading</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            /* Free: manual self-assessment + a Premium upsell. */
            <>
              <Text style={[T.h3, { color: C.text, marginTop: 4, marginBottom: 10 }]}>Did you get it right?</Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  style={[duoBtn(C.correct, C.brandDark, { flex: 1 })]}
                  onPress={() => onSubmit(true)}
                  activeOpacity={0.85}
                >
                  <Text style={[T.btn, { color: '#fff' }]}>✅ I got it  +10</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[duoBtn(C.surface2, C.border, { flex: 1 })]}
                  onPress={() => onSubmit(false)}
                  activeOpacity={0.85}
                >
                  <Text style={[T.btn, { color: C.textMuted }]}>❌ Not quite</Text>
                </TouchableOpacity>
              </View>
              <Text style={[T.small, { color: C.textMuted, textAlign: 'center', marginTop: 12 }]}>
                {isLast ? 'This finishes the lesson — choose one to see your results.' : 'Choose one to continue.'}
              </Text>
              <AiGradeButton
                question={question}
                studentAnswer={text}
                subject={subject}
                isSubscribed={false}
                isConfigured={isConfigured}
                onUpgrade={onUpgrade}
                C={C}
              />
            </>
          )}
        </>
      )}
    </View>
  )
}


function makeStyles(C, insets) {
  return StyleSheet.create({
    root:          { flex: 1, backgroundColor: C.bg },
    safe:          { flex: 1 },

    // Full-screen Reggie intro before the repeat round
    repeatIntroBackdrop: {
      flex: 1,
      backgroundColor: C.bg,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
    },
    repeatIntroTitle: {
      fontSize: 26,
      color: C.text,
      fontFamily: 'Fredoka_600SemiBold',
      textAlign: 'center',
      marginTop: 20,
    },
    repeatIntroSub: {
      fontSize: 15,
      color: C.textMuted,
      fontFamily: 'Nunito_600SemiBold',
      textAlign: 'center',
      marginTop: 10,
      lineHeight: 22,
    },
    repeatIntroBtn: {
      marginTop: 28,
      backgroundColor: C.brand,
      paddingVertical: 15,
      paddingHorizontal: 40,
      borderRadius: 16,
    },
    topRow:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, gap: 10 },
    closeBtn:      { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
    closeBtnText:  { fontSize: 15, color: C.textMuted, fontFamily: 'Nunito_700Bold' },
    progressWrap:  { flex: 1 },
    topRightCol:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
    scoreChip:     { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
    energyRow:     { flexDirection: 'row', justifyContent: 'flex-start', marginTop: 6 },
    scroll:        { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 },
    questionCard:  { backgroundColor: C.surface, borderRadius: 20, padding: 18, marginBottom: 20, borderWidth: 1, borderColor: C.border, borderTopWidth: 3, borderTopColor: C.brand, shadowColor: C.shadow, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 1, shadowRadius: 10, elevation: 5 },
    tutorHintBox: {
      backgroundColor: C.warn + '1A',
      borderColor: C.warn + '55',
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginTop: 12,
    },
    tutorHintText: {
      fontFamily: 'Nunito_600SemiBold',
      fontSize: 13,
      color: C.warn,
      lineHeight: 18,
    },
    questionImage: { width: '100%', height: 200, borderRadius: 10, marginBottom: 12, backgroundColor: C.surface2 },
    choices:       { gap: 12 },
    repeatBanner:  {
      backgroundColor: C.warn + '1A', borderColor: C.warn + '55', borderWidth: 1,
      borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 12,
    },
    repeatBannerText: { fontFamily: 'Fredoka_600SemiBold', fontSize: 13, color: C.warn, textAlign: 'center' },
    confidenceBanner: {
      backgroundColor: C.brand + '1A', borderColor: C.brand + '55', borderWidth: 1,
      borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 12,
    },
    confidenceBannerText: { fontFamily: 'Fredoka_600SemiBold', fontSize: 13, color: C.brand, textAlign: 'center' },
    hintBtn:       {
      alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
      paddingVertical: 8, paddingHorizontal: 14, borderRadius: 99,
      borderWidth: 1.5, borderColor: C.warn, backgroundColor: C.warn + '1A', marginBottom: 4,
    },
    hintText:      { fontFamily: 'Fredoka_600SemiBold', fontSize: 13, color: C.warn },
    choice: {
      flexDirection:  'row',
      alignItems:     'center',
      backgroundColor: C.surface,
      borderRadius:   18,
      padding:        16,
      gap:            14,
      borderWidth:    2,
      borderColor:    C.border,
      shadowColor:    C.shadow,
      shadowOffset:   { width: 0, height: 2 },
      shadowOpacity:  1,
      shadowRadius:   6,
      elevation:      3,
    },
    // Written capstone
    written:          { marginTop: 4 },
    writtenInput: {
      minHeight:       120,
      borderRadius:    16,
      borderWidth:     2,
      padding:         14,
      fontFamily:      'Nunito_600SemiBold',
      fontSize:        15,
      lineHeight:      22,
    },
    writtenYourAnswer: {
      borderRadius:    14,
      borderWidth:     1,
      padding:         14,
      marginBottom:    12,
    },
    writtenModel: {
      borderRadius:    14,
      borderWidth:     1.5,
      borderLeftWidth: 4,
      padding:         16,
      marginBottom:    4,
    },

    choiceSelected: { borderColor: C.brand, backgroundColor: C.brandBg },
    choiceCorrect:  { borderColor: C.correct, backgroundColor: C.correctBg },
    choiceWrong:    { borderColor: C.wrong,   backgroundColor: C.wrongBg },
    choiceDim:      { opacity: 0.35 },
    letterBadge:    { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    letterText:     { fontFamily: 'Fredoka_700Bold', fontSize: 15, color: '#fff' },

    // No-lives gate
    outOfHeartsBanner: {
      position: 'absolute', left: 12, right: 12, bottom: 12,
      borderRadius: 12, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 14,
      alignItems: 'center', zIndex: 50,
    },

    bubble: {
      position:     'absolute',
      top:          90,
      right:        16,
      borderRadius: 12,
      padding:      10,
      maxWidth:     250,
      borderWidth:  1,
      borderColor:  C.border,
      shadowColor:  '#000',
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation:    6,
      zIndex:       60,
    },
    bubbleText: { ...T.small, fontSize: 14, color: C.text, lineHeight: 19 },

    feedbackPanel: {
      position:             'absolute',
      bottom:               0, left: 0, right: 0,
      borderTopLeftRadius:  24,
      borderTopRightRadius: 24,
      borderTopWidth:       3,
      padding:              20,
    },
    feedbackHeader: {
      flexDirection:  'row',
      alignItems:     'center',
      justifyContent: 'space-between',
      marginBottom:   4,
      flexWrap:       'wrap',
      gap:            8,
    },
    comboBadge: {
      flexDirection:  'row',
      alignItems:     'center',
      borderRadius:   12,
      borderWidth:    1.5,
      paddingHorizontal: 10,
      paddingVertical:    5,
    },
  })
}
