import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { ApiError } from '../../lib/api.ts'
import EducationForm from './EducationForm.tsx'

// The form has a <Link>, which needs a router around it
function renderForm(error: unknown = null) {
  const onSubmit = vi.fn()

  render(
    <MemoryRouter>
      <EducationForm
        submitLabel="Add"
        isPending={false}
        error={error}
        onSubmit={onSubmit}
      />
    </MemoryRouter>,
  )

  return onSubmit
}

test('a current study hides the end date and sends it empty', async () => {
  const user = userEvent.setup()
  const onSubmit = renderForm()

  await user.type(screen.getByLabelText('Title'), 'Systems Engineering')
  await user.type(screen.getByLabelText('End date'), '2020-06-30')
  await user.click(screen.getByLabelText('I am currently studying here'))

  expect(screen.queryByLabelText('End date')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Add' }))

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      title: 'Systems Engineering',
      is_current: true,
      end_date: '',
    }),
  )
})

test('shows the 422 errors of Laravel under their fields', () => {
  renderForm(
    new ApiError(422, 'The title field is required.', {
      title: ['The title field is required.'],
    }),
  )

  // aria-describedby links the message to the input, for screen readers too
  expect(screen.getByLabelText('Title')).toHaveAccessibleDescription(
    'The title field is required.',
  )
  expect(screen.getByLabelText('Title')).toBeInvalid()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
