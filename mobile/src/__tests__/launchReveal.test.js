/**
 * The opening covers the app only until it is ready, and never for long.
 */
import React from 'react'
import { AccessibilityInfo } from 'react-native'
import { act, render, screen } from '@testing-library/react-native'

jest.mock('../context/ThemeContext', () => ({ useTheme: () => ({ C: require('../theme').dark }) }))

const LaunchReveal = require('../motion/LaunchReveal').default

let reduceMotion
beforeEach(() => {
  reduceMotion = false
  jest.useFakeTimers()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(async () => reduceMotion)
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove: jest.fn() })
})
afterEach(() => jest.useRealTimers())

const pass = (ms) => act(async () => { jest.advanceTimersByTime(ms) })
const covering = () => screen.queryByTestId('launch-reveal', { includeHiddenElements: true }) != null

test('stays asleep until the app is ready', async () => {
  const onUncover = jest.fn()
  await render(<LaunchReveal ready={false} onUncover={onUncover} />)
  await pass(3000)
  expect(covering()).toBe(true)
  expect(onUncover).not.toHaveBeenCalled()
})

test.each([
  ['a returning student', {}, 750],
  ['a first visit', { long: true }, 2100],
])('is gone soon after for %s', async (_, props, limit) => {
  const onUncover = jest.fn()
  await render(<LaunchReveal ready onUncover={onUncover} {...props} />)
  await pass(limit)
  expect(covering()).toBe(false)
  expect(onUncover).toHaveBeenCalledTimes(1)
})

test('Reduce Motion: only a short fade', async () => {
  reduceMotion = true
  const view = await render(<LaunchReveal ready={false} long />)
  await pass(0)
  await view.rerender(<LaunchReveal ready long />)
  await pass(250)
  expect(covering()).toBe(false)
})
