import { createContext, useContext } from 'react'

/**
 * false while the launch animation (motion/LaunchReveal.jsx) still covers the
 * app, so a screen can hold an entrance until someone can see it.
 */
export const LaunchContext = createContext(true)

export const useLaunched = () => useContext(LaunchContext)
