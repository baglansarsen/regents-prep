import React, { useRef, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTheme } from '../context/ThemeContext'
import { T } from '../styles/duo'
import LessonFigure from '../components/LessonFigure'
import PressableDuo from '../motion/PressableDuo'
import AnswerChoice from '../motion/AnswerChoice'
import ReactingReggie from '../motion/ReactingReggie'
import SpeechBubble from '../motion/SpeechBubble'
import { hapticSuccess, hapticTick } from '../utils/haptics'

/**
 * "Learn it first": the idea, one worked example and one guided question,
 * shown before a lesson's exam questions. Reggie coaches the guided question,
 * which is not scored, costs no energy, and can be retried until it is right.
 */
export default function LearnScreen({ route, navigation }) {
  const { lesson, quizParams } = route.params
  const { idea, note, example, tryIt } = lesson
  const { C } = useTheme()
  const s = makeStyles(C)

  const scrollRef = useRef(null)
  const [picked, setPicked] = useState(null)
  const solved = picked === tryIt.correct
  const count = quizParams.questionSet.length
  const coachLine = picked == null
    ? 'Your turn. This one isn’t scored, so take a guess if you’re not sure.'
    : `${tryIt.feedback[picked]}${solved ? '' : ' Try again.'}`

  function pick(i) {
    if (solved) return
    setPicked(i)
    if (i === tryIt.correct) hapticSuccess()
    else hapticTick()
  }

  // replace, not navigate: Back from the quiz should return to the path.
  const startQuiz = () => navigation.replace('Quiz', quizParams)

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={HIT}>
          <Text style={s.topLink}>← Back</Text>
        </TouchableOpacity>
        {!solved && (
          <TouchableOpacity onPress={startQuiz} accessibilityRole="button" accessibilityLabel="Skip to questions" hitSlop={HIT}>
            <Text style={s.topLink}>Skip to questions</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        // Reggie answers under the last choice; keep him in view.
        onContentSizeChange={() => { if (picked != null) scrollRef.current?.scrollToEnd({ animated: true }) }}
        onLayout={() => { if (solved) scrollRef.current?.scrollToEnd({ animated: true }) }}
      >
        <Text style={s.eyebrow}>Learn it first</Text>
        <Text style={s.title} accessibilityRole="header">{lesson.title}</Text>
        <Text style={s.idea}>{idea}</Text>
        {!!note && (
          <View style={s.note}>
            <Text style={s.noteText}>{note}</Text>
          </View>
        )}

        <Text style={s.section} accessibilityRole="header">Worked example</Text>
        <View style={s.card}>
          <Text style={s.problem}>{example.problem}</Text>
          {example.figure && <LessonFigure figure={example.figure} />}
          {example.steps.map((step, i) => (
            <View key={step.math} style={s.step}>
              <View style={s.stepNum}><Text style={s.stepNumText}>{i + 1}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.math}>{step.math}</Text>
                <Text style={s.why}>{step.why}</Text>
              </View>
            </View>
          ))}
          <Text style={s.check}>{example.check}</Text>
        </View>

        <Text style={s.section} accessibilityRole="header">Your turn</Text>
        <View style={s.card}>
          <Text style={s.problem}>{tryIt.question}</Text>
          {tryIt.figure && <LessonFigure figure={tryIt.figure} />}
          {tryIt.choices.map((choice, i) => {
            const isPicked = picked === i
            const right = isPicked && solved
            const wrong = isPicked && !solved
            return (
              <AnswerChoice key={choice} selected={isPicked} verdict={right ? 'correct' : wrong ? 'wrong' : null}>
                <TouchableOpacity
                  onPress={() => pick(i)}
                  disabled={solved}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={choice}
                  accessibilityState={{ selected: isPicked, disabled: solved }}
                  style={[
                    s.choice,
                    right && { borderColor: C.correct, backgroundColor: C.correctBg },
                    wrong && { borderColor: C.wrong, backgroundColor: C.wrongBg },
                  ]}
                >
                  <Text style={s.choiceText}>{choice}</Text>
                </TouchableOpacity>
              </AnswerChoice>
            )
          })}
          <View style={s.coach}>
            <ReactingReggie
              key={picked ?? 'intro'}
              size={76}
              pose={picked == null ? 'idle' : solved ? 'celebrate' : 'oops'}
              settleTo={picked == null ? undefined : solved ? 'encourage' : 'think'}
              saying={coachLine}
            />
            <SpeechBubble
              text={coachLine}
              tone={picked == null ? undefined : solved ? C.correct : C.wrong}
              style={s.coachBubble}
            />
          </View>
        </View>
      </ScrollView>

      {solved && (
        <View style={s.footer}>
          <PressableDuo color={C.brand} darkColor={C.brandDark} onPress={startQuiz} accessibilityLabel={`Start ${count} questions`}>
            <Text style={[T.btn, { color: '#fff' }]}>{`Start ${count} questions`}</Text>
          </PressableDuo>
        </View>
      )}
    </SafeAreaView>
  )
}

const HIT = { top: 12, bottom: 12, left: 12, right: 12 }

function makeStyles(C) {
  return StyleSheet.create({
    safe:    { flex: 1, backgroundColor: C.bg },
    topbar:  { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
    topLink: { ...T.small, fontSize: 14, color: C.textMuted },
    scroll:  { paddingHorizontal: 20, paddingBottom: 32 },

    eyebrow: { ...T.small, color: C.textMuted, marginTop: 8 },
    title:   { ...T.h1, color: C.text, marginTop: 2 },
    idea:    { ...T.body, fontSize: 17, lineHeight: 26, color: C.text, marginTop: 10 },
    note:    { backgroundColor: C.blueBg, borderRadius: 14, padding: 14, marginTop: 14 },
    noteText: { ...T.body, color: C.text },

    section: { ...T.h3, color: C.text, marginTop: 26, marginBottom: 10 },
    card:    { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16 },
    problem: { fontFamily: 'Nunito_800ExtraBold', fontSize: 19, color: C.text, marginBottom: 14 },
    step:    { flexDirection: 'row', gap: 12, marginBottom: 14 },
    stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
    stepNumText: { ...T.small, fontSize: 12, color: C.textMuted },
    math:    { ...T.body, fontSize: 17, lineHeight: 25, color: C.text },
    why:     { ...T.small, fontSize: 14, lineHeight: 20, color: C.textMuted },
    check:   { ...T.small, fontSize: 14, lineHeight: 20, color: C.text, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 12 },

    choice:  { borderWidth: 2, borderColor: C.border, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16, marginBottom: 10 },
    choiceText: { ...T.body, fontSize: 16, color: C.text },
    coach:   { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 8, marginLeft: -6 },
    coachBubble: { flex: 1, marginBottom: 14 },

    footer:  { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg },
  })
}
