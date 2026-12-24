import type { Metadata } from 'next';

import { ComponentGallery } from '@/components/docs/component-gallery';
import { SiteFrame } from '@/components/navigation/site-frame';

export const metadata: Metadata = {
  alternates: { canonical: '/components' },
  title: 'Components',
};

export default function ComponentsIndexPage() {
  return (
    <SiteFrame>
      <ComponentGallery />
    </SiteFrame>
  );
}
