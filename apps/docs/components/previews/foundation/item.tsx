'use client';

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@spark/registry/item';
import { Box } from 'lucide-react';

export default function ItemExample() {
  return (
    <Item variant="outline" size="sm" className="w-full max-w-72">
      <ItemMedia variant="icon">
        <Box />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Studio scene</ItemTitle>
        <ItemDescription>GLB · 3.2 MB</ItemDescription>
      </ItemContent>
    </Item>
  );
}
