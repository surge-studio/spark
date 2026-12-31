'use client';

import {
  type ColumnDef,
  type SortingState,
  type TableOptions,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react';
import * as React from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table';

export type DataTableProps<TData, TValue = unknown> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  defaultSorting?: SortingState;
  empty?: React.ReactNode;
  getRowId?: TableOptions<TData>['getRowId'];
} & Omit<React.ComponentProps<typeof Table>, 'children'>;

function isTextHeader(header: unknown): header is string {
  return typeof header === 'string';
}

function DataTable<TData, TValue = unknown>({
  data,
  columns,
  defaultSorting = [],
  empty = 'No results.',
  getRowId,
  ...props
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getRowId,
    initialState: { sorting: defaultSorting },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <Table data-slot="data-table" {...props}>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => {
              const { column } = header;
              const sorted = column.getIsSorted();

              const Icon = sorted
                ? { asc: ArrowUpIcon, desc: ArrowDownIcon }[sorted]
                : ArrowUpDownIcon;

              const label = column.columnDef.header;

              const sortable =
                isTextHeader(label) &&
                column.getCanSort() &&
                !column.columns.length;

              return (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  scope={column.columns.length ? 'colgroup' : 'col'}
                  aria-sort={
                    sorted
                      ? ({ asc: 'ascending', desc: 'descending' } as const)[
                          sorted
                        ]
                      : undefined
                  }
                >
                  {!header.isPlaceholder &&
                    (sortable ? (
                      <button
                        type="button"
                        className="hover:text-foreground focus-visible:ring-ring inline-flex h-8 items-center gap-1.5 rounded-sm outline-none focus-visible:ring-2"
                        onClick={column.getToggleSortingHandler()}
                      >
                        {label}
                        <Icon
                          aria-hidden
                          className="text-muted-foreground size-3.5"
                        />
                      </button>
                    ) : (
                      flexRender(label, header.getContext())
                    ))}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {rows.length ? (
          rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={table.getVisibleLeafColumns().length}
              className="text-muted-foreground h-24 text-center"
            >
              {empty}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export { DataTable };
