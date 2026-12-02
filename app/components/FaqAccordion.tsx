"use client";

import { Accordion } from "@/components/arc/accordion/accordion";

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpen?: number;
}

export default function FaqAccordion({ items, defaultOpen = 0 }: FaqAccordionProps) {
  return (
    <div className="faq-accordion">
      <Accordion
        size="md"
        defaultOpen={defaultOpen}
        items={items.map((faq) => ({
          title: faq.q,
          content: <p className="faq-answer-text">{faq.a}</p>,
        }))}
      />
    </div>
  );
}
