import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  Fan,
  Headphones,
  Microwave,
  Printer,
  Snowflake,
  Wind,
} from "lucide-react";
import type { SimulatorCategory } from "@/components/Header";
import { CROSS_CATEGORY_LINKS } from "@/data/categorySeoContent";

interface CrossCategoryLinksProps {
  currentCategory: SimulatorCategory;
}

function getCategoryIcon(id: SimulatorCategory) {
  switch (id) {
    case "humidifiers":
      return Droplets;
    case "microwaves":
      return Microwave;
    case "earbuds":
      return Headphones;
    case "vacuums":
      return Wind;
    case "aircons":
      return Snowflake;
    case "air-purifiers":
      return Fan;
    case "printers":
    default:
      return Printer;
  }
}

export function CrossCategoryLinks({
  currentCategory,
}: CrossCategoryLinksProps) {
  const otherLinks = CROSS_CATEGORY_LINKS.filter(
    (item) => item.id !== currentCategory
  );

  return (
    <section
      aria-labelledby="cross-category-heading"
      className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-5"
    >
      <h2
        id="cross-category-heading"
        className="text-sm font-bold text-ink-primary sm:text-base"
      >
        他の家電の“隠れコスト”も試算する
      </h2>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {otherLinks.map((item) => {
          const Icon = getCategoryIcon(item.id);
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-elevated p-3 transition hover:border-accent-border/60 hover:bg-surface-hover"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-primary sm:text-sm">
                    <Icon className="h-4 w-4 shrink-0 text-accent-text" />
                    <span>{item.label}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent-text" />
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-ink-secondary">
                  {item.hook}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
