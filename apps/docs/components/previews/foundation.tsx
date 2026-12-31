'use client';

import type { FoundationName } from '@spark/content/components';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

const examples = {
  accordion: dynamic(() => import('./foundation/accordion')),
  alert: dynamic(() => import('./foundation/alert')),
  'alert-dialog': dynamic(() => import('./foundation/alert-dialog')),
  'aspect-ratio': dynamic(() => import('./foundation/aspect-ratio')),
  attachment: dynamic(() => import('./foundation/attachment')),
  avatar: dynamic(() => import('./foundation/avatar')),
  badge: dynamic(() => import('./foundation/badge')),
  breadcrumb: dynamic(() => import('./foundation/breadcrumb')),
  'button-group': dynamic(() => import('./foundation/button-group')),
  calendar: dynamic(() => import('./foundation/calendar')),
  card: dynamic(() => import('./foundation/card')),
  carousel: dynamic(() => import('./foundation/carousel')),
  chart: dynamic(() => import('./foundation/chart')),
  checkbox: dynamic(() => import('./foundation/checkbox')),
  'code-block': dynamic(() => import('./foundation/code-block')),
  collapsible: dynamic(() => import('./foundation/collapsible')),
  combobox: dynamic(() => import('./foundation/combobox')),
  command: dynamic(() => import('./foundation/command')),
  'context-menu': dynamic(() => import('./foundation/context-menu')),
  'data-table': dynamic(() => import('./foundation/data-table')),
  'date-picker': dynamic(() => import('./foundation/date-picker')),
  direction: dynamic(() => import('./foundation/direction')),
  drawer: dynamic(() => import('./foundation/drawer')),
  empty: dynamic(() => import('./foundation/empty')),
  field: dynamic(() => import('./foundation/field')),
  form: dynamic(() => import('./foundation/form')),
  'hover-card': dynamic(() => import('./foundation/hover-card')),
  'input-group': dynamic(() => import('./foundation/input-group')),
  'input-otp': dynamic(() => import('./foundation/input-otp')),
  item: dynamic(() => import('./foundation/item')),
  kbd: dynamic(() => import('./foundation/kbd')),
  label: dynamic(() => import('./foundation/label')),
  marker: dynamic(() => import('./foundation/marker')),
  menubar: dynamic(() => import('./foundation/menubar')),
  'native-select': dynamic(() => import('./foundation/native-select')),
  'navigation-menu': dynamic(() => import('./foundation/navigation-menu')),
  pagination: dynamic(() => import('./foundation/pagination')),
  progress: dynamic(() => import('./foundation/progress')),
  questionnaire: dynamic(() => import('./foundation/questionnaire')),
  'radio-group': dynamic(() => import('./foundation/radio-group')),
  resizable: dynamic(() => import('./foundation/resizable')),
  'scroll-area': dynamic(() => import('./foundation/scroll-area')),
  select: dynamic(() => import('./foundation/select')),
  separator: dynamic(() => import('./foundation/separator')),
  sheet: dynamic(() => import('./foundation/sheet')),
  sidebar: dynamic(() => import('./foundation/sidebar')),
  skeleton: dynamic(() => import('./foundation/skeleton')),
  spinner: dynamic(() => import('./foundation/spinner')),
  table: dynamic(() => import('./foundation/table')),
  textarea: dynamic(() => import('./foundation/textarea')),
  toast: dynamic(() => import('./foundation/toast')),
  typography: dynamic(() => import('./foundation/typography')),
} satisfies Record<FoundationName, ComponentType>;

export function isFoundationName(name: string): name is FoundationName {
  return Object.hasOwn(examples, name);
}

export function FoundationPreview({ name }: { name: FoundationName }) {
  const Example = examples[name];

  return (
    <div
      data-preview={name}
      className="flex min-h-48 min-w-0 items-center justify-center rounded-lg border p-4 text-sm sm:p-6"
    >
      <Example />
    </div>
  );
}
