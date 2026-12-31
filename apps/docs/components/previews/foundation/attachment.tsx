'use client';

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@spark/registry/attachment';
import { FileImage, X } from 'lucide-react';
import { useState } from 'react';

export default function AttachmentExample() {
  const [attached, setAttached] = useState(true);

  if (!attached) {
    return (
      <button
        type="button"
        className="text-sm underline underline-offset-4"
        onClick={() => setAttached(true)}
      >
        Restore attachment
      </button>
    );
  }

  return (
    <Attachment>
      <AttachmentMedia>
        <FileImage />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>Height.png</AttachmentTitle>
        <AttachmentDescription>PNG · 2.8 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          aria-label="Remove attachment"
          onClick={() => setAttached(false)}
        >
          <X />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}
