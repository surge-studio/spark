import type { Metadata } from 'next';

import { Editor } from '@/components/editor/editor';

import './studio.css';

export const metadata: Metadata = {
  title: 'Material editor',
  description:
    'Try Spark’s studio controls on a collection of materials with live lighting and finish adjustments.',
  alternates: { canonical: '/editor' },
};

export default function EditorPage() {
  return <Editor />;
}
