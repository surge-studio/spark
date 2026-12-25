'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@spark/registry/card';

export default function CardExample() {
  return (
    <Card size="sm" className="w-full max-w-64">
      <CardHeader>
        <CardTitle>Texture set</CardTitle>
        <CardDescription>Brushed aluminium</CardDescription>
      </CardHeader>
      <CardContent className="flex-row items-center gap-1.5">
        {['#4b525a', '#858b8e', '#b5bbbd', '#d9dbd9'].map((color) => (
          <span
            key={color}
            className="h-12 flex-1 rounded-sm"
            style={{ backgroundColor: color }}
          />
        ))}
      </CardContent>
      <CardFooter className="text-muted-foreground text-xs">
        4 maps · 2048 × 2048
      </CardFooter>
    </Card>
  );
}
