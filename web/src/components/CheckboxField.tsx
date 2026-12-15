interface CheckboxFieldProps {
  label: string
  name: string
  checked: boolean
  onChange: (checked: boolean) => void
  errors?: string[]
}

function CheckboxField({
  label,
  name,
  checked,
  onChange,
  errors = [],
}: CheckboxFieldProps) {
  const hasErrors = errors.length > 0
  const errorId = `${name}-error`

  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? errorId : undefined}
          className="size-4"
        />
        {label}
      </label>
      {hasErrors && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  )
}

export default CheckboxField
