import type { ChangeEvent } from 'react'
import { getErrorMessage, getFieldErrors } from '../lib/formErrors.ts'
import { useDeletePhoto, useUploadPhoto } from '../queries/profile.ts'

interface ProfilePhotoProps {
  photoUrl: string | null
}

function ProfilePhoto({ photoUrl }: ProfilePhotoProps) {
  const uploadPhoto = useUploadPhoto()
  const deletePhoto = useDeletePhoto()
  const busy = uploadPhoto.isPending || deletePhoto.isPending

  // A 422 of the upload belongs to the "photo" field; anything else is a general message
  const error =
    getFieldErrors(uploadPhoto.error).photo?.[0] ??
    getErrorMessage(uploadPhoto.error ?? deletePhoto.error)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Empty the input, so that choosing the same file again also fires onChange
    event.target.value = ''

    if (file !== undefined) {
      deletePhoto.reset()
      uploadPhoto.mutate(file)
    }
  }

  function handleDelete() {
    uploadPhoto.reset()
    deletePhoto.mutate()
  }

  return (
    <section className="mt-6 flex items-center gap-4">
      {photoUrl !== null ? (
        <img
          src={photoUrl}
          alt="Profile photo"
          className="size-24 rounded-full object-cover"
        />
      ) : (
        <div className="flex size-24 items-center justify-center rounded-full bg-gray-200 text-sm text-gray-500">
          No photo
        </div>
      )}

      <div className="space-y-2">
        <div className="flex gap-2">
          {/* The real file input is hidden: the label is what looks like a button */}
          <label className="cursor-pointer rounded border border-gray-300 bg-white px-3 py-1 text-sm focus-within:ring-2 focus-within:ring-blue-600 hover:bg-gray-100 has-disabled:cursor-not-allowed has-disabled:opacity-50">
            {uploadPhoto.isPending
              ? 'Uploading...'
              : photoUrl !== null
                ? 'Change photo'
                : 'Upload photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={busy}
              className="sr-only"
            />
          </label>

          {photoUrl !== null && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="rounded border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
            >
              {deletePhoto.isPending ? 'Removing...' : 'Remove'}
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500">JPEG, PNG or WebP. Max 2 MB.</p>

        {error !== null && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}

export default ProfilePhoto
