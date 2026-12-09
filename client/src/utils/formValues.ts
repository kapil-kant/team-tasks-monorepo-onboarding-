export type FieldKind = 'text' | 'textarea' | 'number' | 'checkbox' | 'date' | 'datetime' | 'select';

export interface FieldDef {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  max?: number;
  min?: number;
  options?: string[];
}

// Empty inputs are left out of the payload so the server applies its own defaults.
export function buildPayload(fields: FieldDef[], values: Record<string, string>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.kind === 'checkbox') {
      payload[field.name] = value === 'true';
      continue;
    }
    if (value === undefined || value.trim() === '') {
      continue;
    }
    payload[field.name] = field.kind === 'number' ? Number(value) : value.trim();
  }
  return payload;
}

function formatValue(field: FieldDef, value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  if (field.kind === 'checkbox') {
    return value ? 'yes' : 'no';
  }
  if (field.kind === 'date') {
    return new Date(String(value)).toLocaleDateString();
  }
  if (field.kind === 'datetime') {
    return new Date(String(value)).toLocaleString();
  }
  return String(value);
}

// The first field is the item's title, so it is skipped here.
export function describeItem(fields: FieldDef[], item: Record<string, unknown>): string {
  return fields
    .slice(1)
    .map((field) => ({ field, text: formatValue(field, item[field.name]) }))
    .filter((entry) => entry.text !== '')
    .map((entry) => `${entry.field.label}: ${entry.text}`)
    .join(' · ');
}
