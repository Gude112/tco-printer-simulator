import { ChevronDown, HelpCircle } from "lucide-react";
import type { SimulatorCategory } from "@/components/Header";
import { CATEGORY_FAQS } from "@/data/categorySeoContent";

interface CategoryFaqSectionProps {
  category: SimulatorCategory;
}

export function CategoryFaqSection({ category }: CategoryFaqSectionProps) {
  const items = CATEGORY_FAQS[category];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="flex items-center gap-2">
        <HelpCircle className="h-4 w-4 shrink-0 text-accent-text" />
        <h2
          id="faq-heading"
          className="text-sm font-bold text-ink-primary sm:text-base"
        >
          よくある質問（FAQ）
        </h2>
      </div>

      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-xl border border-line-subtle bg-surface-inset transition open:border-line-strong"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 text-left text-xs font-bold text-ink-primary sm:text-sm [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="border-t border-line-divider px-3.5 py-3 text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
