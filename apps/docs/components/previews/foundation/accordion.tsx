'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@spark/registry/accordion';

export default function AccordionExample() {
  return (
    <Accordion className="max-w-sm" defaultValue={['surface']}>
      <AccordionItem value="surface">
        <AccordionTrigger>Surface</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">
          Brushed steel · Satin finish
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="lighting">
        <AccordionTrigger>Lighting</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">
          Softbox · 5600 K
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
