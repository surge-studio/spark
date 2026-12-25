'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@spark/registry/avatar';

export default function AvatarExample() {
  return (
    <AvatarGroup aria-label="Project collaborators">
      {['HB', 'MK', 'JL'].map((initials) => (
        <Avatar key={initials} size="lg">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+2</AvatarGroupCount>
    </AvatarGroup>
  );
}
