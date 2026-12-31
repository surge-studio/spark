'use client';

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@spark/registry/pagination';
import { useState } from 'react';

export default function PaginationExample() {
  const [current, setCurrent] = useState(1);

  return (
    <Pagination aria-label="Preview pages">
      <PaginationContent>
        {[1, 2, 3, 4, 5].map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              href={`?page=${page}`}
              aria-label={`Page ${page}`}
              isActive={page === current}
              onClick={(event) => {
                event.preventDefault();
                setCurrent(page);
              }}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  );
}
