import { FlowBackground } from '@spark/registry/flow-background';

export function FlowBackgroundPreview() {
  return (
    <FlowBackground className="border-border grid min-h-72 place-items-center rounded-[10px] border p-6 sm:min-h-96">
      <p className="text-center text-sm text-white">
        Move your pointer to draw a trail.
      </p>
    </FlowBackground>
  );
}
