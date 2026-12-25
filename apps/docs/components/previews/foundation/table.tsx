'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@spark/registry/table';

export default function TableExample() {
  return (
    <Table aria-label="Exported maps">
      <TableHeader>
        <TableRow>
          <TableHead>Map</TableHead>
          <TableHead className="text-right">Size</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {['Albedo', 'Normal', 'Roughness'].map((map) => (
          <TableRow key={map}>
            <TableCell>{map}</TableCell>
            <TableCell className="text-right">2K</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
