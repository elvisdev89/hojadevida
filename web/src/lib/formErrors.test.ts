import { expect, test } from 'vitest'
import { ApiError } from './api.ts'
import { getErrorMessage, getFieldErrors } from './formErrors.ts'

const validationError = new ApiError(422, 'The given data was invalid.', {
  email: ['The email field is required.'],
})

test('a 422 gives errors per field and no general message', () => {
  expect(getFieldErrors(validationError)).toEqual({
    email: ['The email field is required.'],
  })
  expect(getErrorMessage(validationError)).toBeNull()
})

test('other API errors give the message of the API', () => {
  const error = new ApiError(404, 'Not found.')

  expect(getFieldErrors(error)).toEqual({})
  expect(getErrorMessage(error)).toBe('Not found.')
})

test('a network error gives a generic message', () => {
  expect(getErrorMessage(new TypeError('Failed to fetch'))).toBe(
    'Could not connect to the server. Try again later.',
  )
})

test('no error gives no message', () => {
  expect(getErrorMessage(null)).toBeNull()
})
