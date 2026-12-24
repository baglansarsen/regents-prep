import React from 'react'
import { View } from 'react-native'
import Svg, { Line, Circle, Text as SvgText } from 'react-native-svg'
import { useTheme } from '../context/ThemeContext'

/**
 * A small labelled drawing for a "Learn it first" screen, described as data:
 *   { label, width, height, lines: [{ from, to }], points: [{ at }], labels: [{ at, text }] }
 * `accent` draws an item in the brand colour, `muted` in grey. `label` is the
 * screen-reader description.
 */
export default function LessonFigure({ figure }) {
  const { C } = useTheme()
  const { label, width, height, lines = [], points = [], labels = [] } = figure
  const colorOf = (item) => (item.accent ? C.brand : item.muted ? C.textDim : C.text)
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignItems: 'center', marginBottom: 16 }}>
      <Svg width={width * 1.25} height={height * 1.25} viewBox={`0 0 ${width} ${height}`}>
        {lines.map((l, i) => (
          <Line key={`l${i}`} x1={l.from[0]} y1={l.from[1]} x2={l.to[0]} y2={l.to[1]}
            stroke={colorOf(l)} strokeWidth={l.muted ? 1 : 2} strokeLinecap="round" />
        ))}
        {points.map((p, i) => <Circle key={`p${i}`} cx={p.at[0]} cy={p.at[1]} r={3.5} fill={colorOf(p)} />)}
        {labels.map((t, i) => (
          <SvgText key={`t${i}`} x={t.at[0]} y={t.at[1]} fontSize={13} fontFamily="Nunito_700Bold" fill={colorOf(t)}>{t.text}</SvgText>
        ))}
      </Svg>
    </View>
  )
}
