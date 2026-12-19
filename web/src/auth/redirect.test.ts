import { expect, test } from 'vitest'
import { getRedirectPath } from './redirect.ts'

test('returns the saved page', () => {
  expect(getRedirectPath({ from: '/courses/3/edit?tab=1' })).toBe(
    '/courses/3/edit?tab=1',
  )
})

test.each([
  ['no state', null],
  ['a state without from', { other: '/skills' }],
  ['a from that is not a string', { from: 42 }],
  ['a relative path', { from: 'skills' }],
  ['another site', { from: '//evil.example.com' }],
  ['a full URL', { from: 'https://evil.example.com' }],
])('goes home with %s', (_case, state) => {
  expect(getRedirectPath(state)).toBe('/')
})
