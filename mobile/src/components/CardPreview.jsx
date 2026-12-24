import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'

const AROUND = 190   // the sheet's title, buttons and padding

/**
 * A share card on its sheet, shrunk when the phone is too small for it. Only the
 * preview shrinks: `cardRef` is the full-size card, which is what gets captured.
 */
export default function CardPreview({ cardRef, children }) {
  const { width, height } = useWindowDimensions()
  const [card, setCard] = useState(null)
  const scale = card ? Math.min(1, (width - 32) / card.width, (height * 0.95 - AROUND) / card.height) : 1

  return (
    <View style={card && { width: card.width * scale, height: card.height * scale, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ transform: [{ scale }] }}>
        {/* collapsable={false} is required for captureRef on Android */}
        <View
          ref={cardRef}
          collapsable={false}
          onLayout={({ nativeEvent: { layout } }) => setCard({ width: layout.width, height: layout.height })}
        >
          {children}
        </View>
      </View>
    </View>
  )
}
