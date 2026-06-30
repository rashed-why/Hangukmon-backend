import { Transform } from 'class-transformer';

export function ToArray() {
  return Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (value === undefined || value === null) return [];
    return [value];
  });
}
