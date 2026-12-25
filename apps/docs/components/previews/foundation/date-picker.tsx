'use client';

import { DatePicker } from '@spark/registry/date-picker';

export default function DatePickerExample() {
  return (
    <DatePicker
      defaultValue={new Date(2026, 8, 16)}
      placeholder="Review date"
      aria-label="Review date"
    />
  );
}
