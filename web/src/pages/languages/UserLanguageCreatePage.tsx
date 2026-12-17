import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import {
  useCreateUserLanguage,
  useLanguageCatalog,
  useUserLanguages,
} from '../../queries/languages.ts'
import type { UserLanguageInput } from '../../types/api.ts'
import UserLanguageForm from './UserLanguageForm.tsx'

function UserLanguageCreatePage() {
  // Two queries: the catalog, and the languages already added (to leave them out)
  const catalog = useLanguageCatalog()
  const userLanguages = useUserLanguages()
  const createUserLanguage = useCreateUserLanguage()
  const navigate = useNavigate()

  function handleSubmit(values: UserLanguageInput) {
    createUserLanguage.mutate(values, {
      onSuccess: () => navigate('/languages'),
    })
  }

  const isPending = catalog.isPending || userLanguages.isPending
  const loadError = catalog.error ?? userLanguages.error

  // Derived on every render from both queries: no extra state needed
  const addedIds = new Set(userLanguages.data?.map((language) => language.id))
  const options = (catalog.data ?? [])
    .filter((language) => !addedIds.has(language.id))
    .map((language) => ({ value: String(language.id), label: language.name }))

  return (
    <>
      <h1 className="text-2xl font-bold">Add language</h1>

      {isPending && <p className="mt-6 text-sm text-gray-500">Loading...</p>}
      {loadError !== null && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(loadError)}
        </p>
      )}
      {!isPending && loadError === null && options.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have added every language of the catalog.{' '}
          <Link to="/languages" className="text-blue-700 underline">
            Back to your languages
          </Link>
        </p>
      )}
      {!isPending && loadError === null && options.length > 0 && (
        <UserLanguageForm
          languageOptions={options}
          submitLabel="Add"
          isPending={createUserLanguage.isPending}
          error={createUserLanguage.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default UserLanguageCreatePage
