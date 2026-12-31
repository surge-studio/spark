'use client';

import { Calendar } from '@spark/registry/calendar';
import { useState } from 'react';

const day = new Date(2026, 8, 16);

export default function CalendarExample() {
  const [selected, setSelected] = useState<Date | undefined>(day);

  return (
    <Calendar
      mode="single"
      defaultMonth={day}
      selected={selected}
      onSelect={setSelected}
      className="rounded-lg border"
    />
  );
}
