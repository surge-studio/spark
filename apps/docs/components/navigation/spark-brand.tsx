import { SurgeMenu } from '@spark/registry/surge-menu';
import { Zap } from 'lucide-react';
import Link from 'next/link';

export function SparkBrand({ panelClassName }: { panelClassName?: string }) {
  return (
    <div className="-ms-2 flex shrink-0 items-center">
      <SurgeMenu
        current="spark"
        align="start"
        panelClassName={panelClassName}
        className="hover:bg-accent! aria-expanded:bg-accent! focus-visible:outline-ring rounded-md transition-colors"
      />
      <span
        aria-hidden="true"
        className="bg-foreground/15 ms-1 me-3 h-4.5 w-px max-[24rem]:hidden"
      />
      <Link
        href="/"
        aria-label="Spark homepage"
        className="text-foreground flex h-10 items-center gap-1.25 rounded-sm text-[17px] font-[650] tracking-[-0.04em] max-[24rem]:gap-0.5 max-[24rem]:text-base"
      >
        <Zap
          size={20}
          className="max-[24rem]:size-4"
          strokeWidth={1.6}
          fill="currentColor"
          aria-hidden="true"
        />
        Spark
      </Link>
    </div>
  );
}
