import type { FC } from 'react';

import { cn } from '@/lib/utils';

interface SurgeLogoProps {
  readonly variant?: 'default' | 'symbol' | 'wordmark';
  readonly orientation?: 'horizontal' | 'vertical';
  readonly className?: string;
  readonly title?: string;
}

const Wordmark: FC<Pick<SurgeLogoProps, 'className' | 'title'>> = ({
  className,
  title,
}) => (
  <svg
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
    className={cn('w-32', className)}
    fill="currentColor"
    version="1.1"
    viewBox="0 0 180.4 21.7"
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    xmlSpace="preserve"
    x="0px"
    y="0px"
  >
    {title ? <title>{title}</title> : undefined}
    <g id="Text">
      <g>
        <path d="M0,4.2C0,1.4,1.6,0,4.7,0s4.7,1.4,4.7,4.2v2.6H6.6V4.2C6.6,3,6,2.4,4.7,2.4l0,0C3.4,2.4,2.8,3,2.8,4.2v2C2.8,7.3,4,8.6,6.3,10c2.1,1.3,3.2,2.9,3.2,4.7v2.7c0,2.8-1.6,4.2-4.7,4.2c-3.2,0-4.7-1.4-4.7-4.2v-2.6h2.8v2.6c0,1.2,0.6,1.8,1.9,1.8s1.9-0.6,1.9-1.8v-2.5c0-1.2-1.2-2.5-3.5-3.9C1.1,9.7,0,8.1,0,6.2C0,6.2,0,4.2,0,4.2z" />
        <path d="M52.5,17.5c0,2.8-1.6,4.2-4.7,4.2c-3.1,0-4.7-1.4-4.7-4.2V0.4h2.8v17.1c0,1.2,0.6,1.8,1.9,1.8s1.9-0.6,1.9-1.8V0.4h2.8V17.5z" />
        <path d="M86.2,0.3H91c2.9,0,4.3,1.4,4.3,4.2v3.3c0,1.8-1,2.9-2.9,3.6l3.9,9.9h-3.1L90,11.8l-1.1,0.1v9.4h-2.8L86.2,0.3L86.2,0.3z M89,2.7v6.9h1.2c0.5,0,0.9,0,1.2-0.1c0.8-0.3,1.2-0.9,1.2-1.7V4.5c0-1.2-0.6-1.8-1.9-1.8L89,2.7L89,2.7z" />
        <path d="M138.4,17.5c0,2.8-1.6,4.2-4.7,4.2c-3.1,0-4.7-1.4-4.7-4.2V4.3c0-2.8,1.6-4.2,4.7-4.2s4.7,1.4,4.7,4.2v2.6h-2.8V4.3c0-1.2-0.6-1.8-1.9-1.8l0,0c-1.3,0-1.9,0.6-1.9,1.8v13.2c0,1.2,0.6,1.8,1.9,1.8s1.9-0.6,1.9-1.8v-5.4h-1.8V9.7h4.6V17.5z" />
        <path d="M172,0.3h8.4v2.4h-5.7v6.9h4.9V12h-4.9v6.9h5.7v2.4H172V0.3z" />
      </g>
    </g>
  </svg>
);

const Symbol: FC<Pick<SurgeLogoProps, 'className' | 'title'>> = ({
  className,
  title,
}) => (
  <svg
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
    className={cn('w-8', className)}
    fill="currentColor"
    version="1.1"
    viewBox="0 0 93.2 116.6"
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    xmlSpace="preserve"
    x="0px"
    y="0px"
  >
    {title ? <title>{title}</title> : undefined}
    <g>
      <g>
        <path d="M7.9,96.6c-0.3,0-0.7-0.1-0.9-0.3c-0.5-0.5-0.5-1.3,0-1.8l34.9-34.9H21.3c-0.5,0-1-0.3-1.2-0.8c-0.2-0.5-0.1-1,0.3-1.3l40.2-40.2c0.5-0.5,1.3-0.5,1.8,0s0.5,1.3,0,1.8l-37.9,38h20.5c0.5,0,1,0.3,1.2,0.8c0.2,0.5,0.1,1-0.3,1.3l-37,37C8.5,96.5,8.2,96.6,7.9,96.6z" />
      </g>
      <path d="M92.8,2.1c0.5-0.5,0.5-1.3,0-1.8s-1.3-0.5-1.8,0L40.6,50.8c-0.3,0.3-0.5,0.9-0.3,1.3c0.2,0.5,0.7,0.8,1.2,0.8H62L0.4,114.5c-0.5,0.5-0.5,1.3,0,1.8c0.3,0.3,0.6,0.3,0.9,0.3s0.7-0.1,0.9-0.3l63.8-63.8c0.3-0.3,0.5-0.9,0.3-1.3c-0.2-0.5-0.7-0.8-1.2-0.8h-7.1l31.2-31.2c0.5-0.5,0.5-1.3,0-1.8s-1.3-0.5-1.8,0l-33.2,33h-9.8L92.8,2.1z" />
      <g>
        <path d="M34.7,96.6c-0.3,0-0.7-0.1-0.9-0.3c-0.5-0.5-0.5-1.3,0-1.8l30.2-30.2c0.5-0.5,1.3-0.5,1.8,0c0.5,0.5,0.5,1.3,0,1.8L35.6,96.2C35.4,96.5,35.1,96.6,34.7,96.6z" />
      </g>
    </g>
  </svg>
);

const FullLogo: FC<
  Pick<SurgeLogoProps, 'orientation' | 'className' | 'title'>
> = ({ orientation = 'horizontal', className, title }) => (
  <div
    aria-label={title}
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
    className={cn(
      'inline-flex items-center gap-6',
      orientation === 'vertical' && 'flex-col',
      className
    )}
  >
    <Symbol />
    <Wordmark />
  </div>
);

const SurgeLogo: FC<SurgeLogoProps> = ({
  variant,
  orientation,
  className,
  title,
}) => {
  if (variant === 'symbol') {
    return <Symbol className={className} title={title} />;
  }

  if (variant === 'wordmark') {
    return <Wordmark className={className} title={title} />;
  }

  return (
    <FullLogo orientation={orientation} className={className} title={title} />
  );
};

export { SurgeLogo };

export type { SurgeLogoProps };
