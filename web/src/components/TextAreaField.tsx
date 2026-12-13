interface TextAreaFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  errors?: string[]
  rows?: number
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  errors = [],
  rows = 4,
}: TextAreaFieldProps) {
  const hasErrors = errors.length > 0
  const errorId = `${name}-error`

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? errorId : undefined}
        className="mt-1 w-full rounded border border-gray-300 px-3 py-2 aria-invalid:border-red-600"
      />
      {hasErrors && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  )
}

export default TextAreaField
