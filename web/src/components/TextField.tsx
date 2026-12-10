interface TextFieldProps {
  label: string
  name: string
  type?: string
  value: string
  onChange: (value: string) => void
  errors?: string[]
  autoComplete?: string
}

function TextField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  errors = [],
  autoComplete,
}: TextFieldProps) {
  const hasErrors = errors.length > 0
  const errorId = `${name}-error`

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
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

export default TextField
