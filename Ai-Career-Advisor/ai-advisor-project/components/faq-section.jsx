'use client';

import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { faqs } from '@/data/faqs';

export default function FAQSection() {
  const [mounted, setMounted] = useState(false);

  // Only render after hydration to avoid mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="border rounded-lg p-4 bg-muted/50"
          >
            <h3 className="font-semibold">{faq.question}</h3>
            <p className="text-sm text-muted-foreground mt-2">{faq.answer}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Accordion type="single" collapsible suppressHydrationWarning>
        {faqs.map((faq, index) => (
          <AccordionItem
            key={index}
            value={`faq-${index}`}
            suppressHydrationWarning
          >
            <AccordionTrigger suppressHydrationWarning>
              {faq.question}
            </AccordionTrigger>
            <AccordionContent suppressHydrationWarning>
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
