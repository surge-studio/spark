import type { Metadata } from 'next';

import { Hero } from '@/components/marketing/hero';
import { SiteFrame } from '@/components/navigation/site-frame';

export default function Home() {
  return (
    <SiteFrame>
      <Hero />
    </SiteFrame>
  );
}

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};
