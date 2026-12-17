import { Link } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { languageLevelLabels } from '../../lib/labels.ts'
import {
  useDeleteUserLanguage,
  useUserLanguages,
} from '../../queries/languages.ts'
import type { UserLanguage } from '../../types/api.ts'

function UserLanguagesPage() {
  const userLanguages = useUserLanguages()
  const deleteUserLanguage = useDeleteUserLanguage()

  function handleDelete(language: UserLanguage) {
    if (window.confirm(`Remove ${language.name} from your CV?`)) {
      deleteUserLanguage.mutate(language.id)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Languages</h1>
        <Link
          to="/languages/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add language
        </Link>
      </div>

      {deleteUserLanguage.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(deleteUserLanguage.error)}
        </p>
      )}

      {userLanguages.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {userLanguages.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(userLanguages.error)}
        </p>
      )}
      {userLanguages.isSuccess && userLanguages.data.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have not added any languages yet.
        </p>
      )}

      {userLanguages.isSuccess && userLanguages.data.length > 0 && (
        <ul className="mt-6 divide-y divide-gray-200 rounded border border-gray-200 bg-white">
          {userLanguages.data.map((language) => (
            <li
              key={language.id}
              className="flex items-center justify-between gap-4 px-4 py-2"
            >
              <p>
                <span className="font-medium">{language.name}</span>{' '}
                <span className="text-sm text-gray-500">
                  · {languageLevelLabels[language.level]}
                  {language.certification !== null &&
                    ` · ${language.certification}`}
                </span>
              </p>

              <div className="flex shrink-0 gap-2 text-sm">
                <Link
                  to={`/languages/${language.id}/edit`}
                  className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(language)}
                  disabled={deleteUserLanguage.isPending}
                  className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default UserLanguagesPage
