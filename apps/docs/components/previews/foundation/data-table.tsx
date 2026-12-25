'use client';

import { DataTable } from '@spark/registry/data-table';

const assets = [
  { name: 'Quartz', maps: 4 },
  { name: 'Basalt', maps: 6 },
  { name: 'Walnut', maps: 3 },
];

export default function DataTableExample() {
  return (
    <div className="w-full max-w-sm rounded-md border">
      <DataTable
        aria-label="Texture sets"
        data={assets}
        getRowId={(row) => row.name}
        columns={[
          { accessorKey: 'name', header: 'Material' },
          { accessorKey: 'maps', header: 'Maps' },
        ]}
      />
    </div>
  );
}
