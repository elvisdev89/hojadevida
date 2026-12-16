import type { ChangeEvent } from 'react'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import {
  useDeleteCertificate,
  useDownloadCertificate,
  useUploadCertificate,
} from '../../queries/courses.ts'
import type { Course } from '../../types/api.ts'

interface CourseCertificateProps {
  course: Course
}

function CourseCertificate({ course }: CourseCertificateProps) {
  const uploadCertificate = useUploadCertificate(course.id)
  const deleteCertificate = useDeleteCertificate(course.id)
  const downloadCertificate = useDownloadCertificate()
  const busy =
    uploadCertificate.isPending ||
    deleteCertificate.isPending ||
    downloadCertificate.isPending

  // A 422 of the upload belongs to the "certificate" field; anything else is a general message
  const error =
    getFieldErrors(uploadCertificate.error).certificate?.[0] ??
    getErrorMessage(
      uploadCertificate.error ??
        deleteCertificate.error ??
        downloadCertificate.error,
    )

  function resetErrors() {
    uploadCertificate.reset()
    deleteCertificate.reset()
    downloadCertificate.reset()
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Empty the input, so that choosing the same file again also fires onChange
    event.target.value = ''

    if (file !== undefined) {
      resetErrors()
      uploadCertificate.mutate(file)
    }
  }

  function handleDownload() {
    resetErrors()
    downloadCertificate.mutate(course)
  }

  function handleDelete() {
    if (window.confirm('Remove the certificate?')) {
      resetErrors()
      deleteCertificate.mutate()
    }
  }

  return (
    <section className="mt-8 border-t border-gray-200 pt-6">
      <h2 className="text-lg font-semibold">Certificate</h2>
      <p className="mt-1 text-sm text-gray-600">
        {course.has_certificate
          ? 'This course has a certificate.'
          : 'No certificate attached.'}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {course.has_certificate && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="rounded border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
          >
            {downloadCertificate.isPending ? 'Downloading...' : 'Download'}
          </button>
        )}

        <label className="cursor-pointer rounded border border-gray-300 bg-white px-3 py-1 text-sm focus-within:ring-2 focus-within:ring-blue-600 hover:bg-gray-100 has-disabled:cursor-not-allowed has-disabled:opacity-50">
          {uploadCertificate.isPending
            ? 'Uploading...'
            : course.has_certificate
              ? 'Replace'
              : 'Upload certificate'}
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            onChange={handleFileChange}
            disabled={busy}
            className="sr-only"
          />
        </label>

        {course.has_certificate && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="rounded border border-red-300 bg-white px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {deleteCertificate.isPending ? 'Removing...' : 'Remove'}
          </button>
        )}
      </div>

      <p className="mt-2 text-xs text-gray-500">PDF, JPG or PNG. Max 5 MB.</p>

      {error !== null && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  )
}

export default CourseCertificate
