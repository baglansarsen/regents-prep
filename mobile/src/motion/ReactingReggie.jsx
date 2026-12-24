import React, { useEffect, useState } from 'react'
import AnimatedReggie from './AnimatedReggie'

const SETTLE_MS = 1700

/**
 * Reggie's one-shot reaction to an answer or a result, then the pose he holds
 * afterwards (`settleTo`): after a miss he moves on to working it out instead
 * of staying sad. Remount to react again. Other props go to <AnimatedReggie>.
 */
export default function ReactingReggie({ pose = 'idle', settleTo, look, size = 48, ...rest }) {
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    setSettled(false)
    if (!settleTo) return
    const timer = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [pose, settleTo])

  return <AnimatedReggie pose={settled ? settleTo : pose} look={settled ? look : undefined} size={size} {...rest} />
}
