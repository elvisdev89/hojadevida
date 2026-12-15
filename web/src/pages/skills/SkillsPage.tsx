import { Link } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { skillCategoryOptions, skillLevelLabels } from '../../lib/labels.ts'
import { useDeleteSkill, useSkills } from '../../queries/skills.ts'
import type { Skill } from '../../types/api.ts'

function SkillsPage() {
  const skills = useSkills()
  const deleteSkill = useDeleteSkill()

  function handleDelete(skill: Skill) {
    if (window.confirm(`Delete "${skill.name}"?`)) {
      deleteSkill.mutate(skill.id)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Skills</h1>
        <Link
          to="/skills/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add skill
        </Link>
      </div>

      {deleteSkill.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(deleteSkill.error)}
        </p>
      )}

      {skills.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {skills.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(skills.error)}
        </p>
      )}
      {skills.isSuccess && skills.data.length === 0 && (
        <p className="mt-6 text-gray-600">You have not added any skills yet.</p>
      )}

      {/* One group per category, in the order of the labels; the API already
          sorts each group by name, and filter() keeps that order */}
      {skills.isSuccess &&
        skillCategoryOptions.map((category) => {
          const group = skills.data.filter(
            (skill) => skill.category === category.value,
          )

          if (group.length === 0) {
            return null
          }

          return (
            <section key={category.value} className="mt-6">
              <h2 className="text-lg font-semibold">{category.label}</h2>
              <ul className="mt-2 divide-y divide-gray-200 rounded border border-gray-200 bg-white">
                {group.map((skill) => (
                  <li
                    key={skill.id}
                    className="flex items-center justify-between gap-4 px-4 py-2"
                  >
                    <p>
                      <span className="font-medium">{skill.name}</span>{' '}
                      <span className="text-sm text-gray-500">
                        · {skillLevelLabels[skill.level]}
                      </span>
                    </p>

                    <div className="flex shrink-0 gap-2 text-sm">
                      <Link
                        to={`/skills/${skill.id}/edit`}
                        className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(skill)}
                        disabled={deleteSkill.isPending}
                        className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
    </>
  )
}

export default SkillsPage
