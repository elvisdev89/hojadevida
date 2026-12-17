import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatMonthYear, formatPeriod } from '../lib/dates.ts'
import { getErrorMessage } from '../lib/formErrors.ts'
import {
  educationLevelLabels,
  languageLevelLabels,
  skillCategoryOptions,
  skillLevelLabels,
} from '../lib/labels.ts'
import { useCv, useDownloadCvPdf } from '../queries/cv.ts'
import type { Cv, Profile } from '../types/api.ts'

interface CvSectionProps {
  title: string
  editTo: string
  isEmpty: boolean
  children: ReactNode
}

// children is what goes between <CvSection> and </CvSection>, like $slot in a Blade component
function CvSection({ title, editTo, isEmpty, children }: CvSectionProps) {
  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between border-b border-gray-200 pb-1">
        <h2 className="font-semibold tracking-wide text-gray-800 uppercase">
          {title}
        </h2>
        <Link to={editTo} className="text-sm text-blue-700 hover:underline">
          {isEmpty ? 'Add' : 'Edit'}
        </Link>
      </div>
      {isEmpty ? (
        // The PDF leaves empty sections out; the preview shows them as a hint
        <p className="mt-2 text-sm text-gray-400">Nothing added yet.</p>
      ) : (
        <div className="mt-2 space-y-3">{children}</div>
      )}
    </section>
  )
}

function CvHeader({ email, profile }: { email: string; profile: Profile }) {
  const contact = [email, profile.phone, profile.city, profile.address].filter(
    (part) => part !== null,
  )

  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold">
          {profile.first_name} {profile.last_name}
        </h2>
        <p className="mt-1 text-sm text-gray-600">{contact.join(' · ')}</p>
      </div>
      {profile.photo_url !== null && (
        <img
          src={profile.photo_url}
          alt=""
          className="size-20 rounded object-cover"
        />
      )}
    </header>
  )
}

// Same sections and order as the PDF (resources/views/pdf/cv.blade.php)
function CvDocument({ cv, profile }: { cv: Cv; profile: Profile }) {
  return (
    <article className="mt-6 rounded border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <CvHeader email={cv.email} profile={profile} />

      {profile.summary !== null && (
        // whitespace-pre-line keeps the line breaks, like nl2br() in the PDF
        <p className="mt-4 whitespace-pre-line text-gray-700">
          {profile.summary}
        </p>
      )}

      <CvSection
        title="Work experience"
        editTo="/work-experiences"
        isEmpty={cv.work_experiences.length === 0}
      >
        {cv.work_experiences.map((experience) => (
          <div key={experience.id}>
            <div className="flex justify-between gap-4">
              <p className="font-medium">
                {experience.position} · {experience.company}
              </p>
              <p className="shrink-0 text-sm text-gray-500">
                {formatPeriod(experience.start_date, experience.end_date)}
              </p>
            </div>
            <p className="text-sm whitespace-pre-line text-gray-700">
              {experience.responsibilities}
            </p>
            {experience.achievements !== null && (
              <p className="mt-1 text-sm whitespace-pre-line text-gray-700">
                <em>Achievements:</em> {experience.achievements}
              </p>
            )}
          </div>
        ))}
      </CvSection>

      <CvSection
        title="Education"
        editTo="/educations"
        isEmpty={cv.educations.length === 0}
      >
        {cv.educations.map((education) => (
          <div key={education.id}>
            <div className="flex justify-between gap-4">
              <p className="font-medium">
                {education.title} · {education.institution}
              </p>
              <p className="shrink-0 text-sm text-gray-500">
                {formatPeriod(education.start_date, education.end_date)}
              </p>
            </div>
            <p className="text-sm text-gray-500">
              {educationLevelLabels[education.level]}
            </p>
            {education.description !== null && (
              <p className="text-sm whitespace-pre-line text-gray-700">
                {education.description}
              </p>
            )}
          </div>
        ))}
      </CvSection>

      <CvSection
        title="Courses and certifications"
        editTo="/courses"
        isEmpty={cv.courses.length === 0}
      >
        {cv.courses.map((course) => (
          <div key={course.id} className="flex justify-between gap-4">
            <p className="font-medium">
              {course.name} · {course.institution}
            </p>
            <p className="shrink-0 text-sm text-gray-500">
              {formatMonthYear(course.completed_at)}
              {course.expires_at !== null &&
                ` (expires ${formatMonthYear(course.expires_at)})`}
            </p>
          </div>
        ))}
      </CvSection>

      <CvSection
        title="Skills"
        editTo="/skills"
        isEmpty={cv.skills.length === 0}
      >
        {skillCategoryOptions.map((category) => {
          const group = cv.skills.filter(
            (skill) => skill.category === category.value,
          )

          if (group.length === 0) {
            return null
          }

          return (
            <p key={category.value} className="text-sm">
              <strong>{category.label}:</strong>{' '}
              {group
                .map(
                  (skill) => `${skill.name} (${skillLevelLabels[skill.level]})`,
                )
                .join(', ')}
            </p>
          )
        })}
      </CvSection>

      <CvSection
        title="Languages"
        editTo="/languages"
        isEmpty={cv.languages.length === 0}
      >
        {cv.languages.map((language) => (
          <p key={language.id} className="text-sm">
            <strong>{language.name}:</strong>{' '}
            {languageLevelLabels[language.level]}
            {language.certification !== null && ` · ${language.certification}`}
          </p>
        ))}
      </CvSection>

      <CvSection
        title="References"
        editTo="/references"
        isEmpty={cv.references.length === 0}
      >
        {cv.references.map((reference) => (
          <div key={reference.id} className="text-sm">
            <p className="font-medium">{reference.full_name}</p>
            {reference.company !== null && (
              <p className="text-gray-700">
                {[reference.position, reference.company]
                  .filter((part) => part !== null)
                  .join(' · ')}
              </p>
            )}
            <p className="text-gray-500">
              {[reference.phone, reference.email]
                .filter((part) => part !== null)
                .join(' · ')}
            </p>
          </div>
        ))}
      </CvSection>
    </article>
  )
}

function CvPage() {
  const cv = useCv()
  const downloadPdf = useDownloadCvPdf()
  // GET /me/cv/pdf responds 404 until the profile exists
  const hasProfile = cv.isSuccess && cv.data.profile !== null

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My CV</h1>
        <button
          type="button"
          onClick={() => downloadPdf.mutate()}
          disabled={!hasProfile || downloadPdf.isPending}
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {downloadPdf.isPending ? 'Generating...' : 'Download PDF'}
        </button>
      </div>

      {downloadPdf.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(downloadPdf.error)}
        </p>
      )}

      {cv.isPending && <p className="mt-6 text-sm text-gray-500">Loading...</p>}
      {cv.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(cv.error)}
        </p>
      )}
      {cv.isSuccess && cv.data.profile === null && (
        <p className="mt-6 text-gray-700">
          Start by filling in your{' '}
          <Link to="/profile" className="text-blue-700 underline">
            profile
          </Link>
          . Then you will see your CV here and download it as PDF.
        </p>
      )}
      {cv.isSuccess && cv.data.profile !== null && (
        <CvDocument cv={cv.data} profile={cv.data.profile} />
      )}
    </>
  )
}

export default CvPage
