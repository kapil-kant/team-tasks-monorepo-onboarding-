import { FormEvent, useState } from 'react';
import { buildPayload, FieldDef } from '../../utils/formValues';

interface ResourceFormProps {
  fields: FieldDef[];
  submitLabel: string;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}

export function ResourceForm({ fields, submitLabel, onSubmit }: ResourceFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function setValue(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await onSubmit(buildPayload(fields, values));
      setValues({});
    } catch {
      // The page shows the error; the typed values stay so the user can fix them.
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {fields.map((field) => (
        <label key={field.name}>
          {field.label}
          {field.required ? ' *' : ''}{' '}
          {field.kind === 'textarea' && (
            <textarea value={values[field.name] ?? ''} maxLength={field.max} onChange={(event) => setValue(field.name, event.target.value)} />
          )}
          {field.kind === 'select' && (
            <select value={values[field.name] ?? ''} onChange={(event) => setValue(field.name, event.target.value)}>
              <option value="">Default</option>
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          )}
          {field.kind === 'checkbox' && (
            <input type="checkbox" checked={values[field.name] === 'true'} onChange={(event) => setValue(field.name, String(event.target.checked))} />
          )}
          {(field.kind === 'text' || field.kind === 'number' || field.kind === 'date' || field.kind === 'datetime') && (
            <input
              type={field.kind === 'datetime' ? 'datetime-local' : field.kind}
              value={values[field.name] ?? ''}
              maxLength={field.kind === 'text' ? field.max : undefined}
              min={field.kind === 'number' ? field.min : undefined}
              max={field.kind === 'number' ? field.max : undefined}
              onChange={(event) => setValue(field.name, event.target.value)}
            />
          )}{' '}
        </label>
      ))}
      <button type="submit" disabled={busy}>
        {submitLabel}
      </button>
    </form>
  );
}
