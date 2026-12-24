import { LogoPreviewCard } from '@spark/registry/logo-preview-card';
import { SurgeLogo } from '@spark/registry/surge-logo';

export function SurgeLogoPreview() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <LogoPreviewCard label="symbol">
        <SurgeLogo variant="symbol" className="text-foreground w-12" />
      </LogoPreviewCard>
      <LogoPreviewCard label="wordmark">
        <SurgeLogo variant="wordmark" className="text-foreground" />
      </LogoPreviewCard>
      <LogoPreviewCard label="default">
        <SurgeLogo className="text-foreground" />
      </LogoPreviewCard>
    </div>
  );
}
