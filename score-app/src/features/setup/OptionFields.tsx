import type { GameOptions, OptionValue } from '../../core/types'
import type { OptionField } from '../../games/types'

interface Props {
  fields: OptionField[]
  options: GameOptions
  onChange: (key: string, value: OptionValue) => void
}

export function OptionFields({ fields, options, onChange }: Props) {
  return fields
    .filter((field) => field.visibleWhen?.(options) ?? true)
    .map((field) => {
      const value = options[field.key]

      switch (field.kind) {
        case 'choice':
          return (
            <fieldset key={field.key} className="option">
              <legend>{field.label}</legend>
              <div className="segmented">
                {field.choices.map((choice) => (
                  <label key={choice.value}>
                    <input
                      type="radio"
                      name={field.key}
                      checked={value === choice.value}
                      onChange={() => onChange(field.key, choice.value)}
                    />
                    <span>{choice.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )

        case 'number':
          return (
            <label key={field.key} className="option option--inline">
              <span>
                {field.label}
                {field.help && <small className="muted">{field.help}</small>}
              </span>
              <input
                className="field option__number"
                type="text"
                inputMode="numeric"
                value={String(value)}
                onFocus={(event) => event.target.select()}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, '')
                  onChange(field.key, Math.min(Number(digits), field.max))
                }}
              />
            </label>
          )

        case 'toggle':
          return (
            <label key={field.key} className="option option--inline">
              <span>{field.label}</span>
              <input
                className="switch"
                type="checkbox"
                role="switch"
                checked={value === true}
                onChange={(event) => onChange(field.key, event.target.checked)}
              />
            </label>
          )
      }
    })
}
