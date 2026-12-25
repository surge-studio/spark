'use client';

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@spark/registry/resizable';

export default function ResizableExample() {
  return (
    <div className="h-40 w-full max-w-md overflow-hidden rounded-lg border text-xs font-medium">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="35%" minSize="22%">
          <div className="grid h-full place-items-center">Layers</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize layers" />
        <ResizablePanel minSize="30%">
          <div className="bg-muted/50 grid h-full place-items-center">
            Canvas
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
