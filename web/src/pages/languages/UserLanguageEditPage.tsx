import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import {
  useUpdateUserLanguage,
  useUserLanguages,
} from '../../queries/languages.ts'
import type { UserLanguageInput } from '../../types/api.ts'
import UserLanguageForm from './UserLanguageForm.tsx'

function UserLanguageEditPage() {
  // /languages/:id/edit: the id of the language in the catalog
  const languageId = Number(useParams().id)
  const userLanguages = useUserLanguages()
  const updateUserLanguage = useUpdateUserLanguage(languageId)
  const navigate = useNavigate()

  // No GET /me/languages/{language}: take it from the list (usually already cached)
  const userLanguage = userLanguages.data?.find(
    (language) => language.id === languageId,
  )

  // PUT only accepts level and certification: leave language_id out
  function handleSubmit({ level, certification }: UserLanguageInput) {
    updateUserLanguage.mutate(
      { level, certification },
      { onSuccess: () => navigate('/languages') },
    )
  }

  return (
    <>
      <h1 className="text-2xl font-bold">
        Edit {userLanguage?.name ?? 'language'}
      </h1>

      {userLanguages.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {userLanguages.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(userLanguages.error)}
        </p>
      )}
      {userLanguages.isSuccess && userLanguage === undefined && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          Not found.
        </p>
      )}
      {userLanguage !== undefined && (
        <UserLanguageForm
          userLanguage={userLanguage}
          submitLabel="Save"
          isPending={updateUserLanguage.isPending}
          error={updateUserLanguage.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default UserLanguageEditPage
