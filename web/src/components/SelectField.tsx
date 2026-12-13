interface SelectFieldProps<T extends string> {
  label: string
  name: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  errors?: string[]
}

function SelectField<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
  errors = [],
}: SelectFieldProps<T>) {
  const hasErrors = errors.length > 0
  const errorId = `${name}-error`

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        // The browser only offers the values of the options, so the cast is safe
        onChange={(event) => onChange(event.target.value as T)}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? errorId : undefined}
        className="mt-1 w-full rounded border border-gray-300 px-3 py-2 aria-invalid:border-red-600"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hasErrors && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  )
}

export default SelectField
