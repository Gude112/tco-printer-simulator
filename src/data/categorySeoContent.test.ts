import { describe, expect, it } from "vitest";
import type { SimulatorCategory } from "@/components/Header";
import {
  CATEGORY_FAQS,
  CROSS_CATEGORY_LINKS,
} from "@/data/categorySeoContent";

const ALL_GENRES: SimulatorCategory[] = [
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
  "aircons",
  "air-purifiers",
];

describe("categorySeoContent", () => {
  it("provides 4-5 non-empty unique FAQs for every genre", () => {
    for (const genre of ALL_GENRES) {
      const items = CATEGORY_FAQS[genre];
      expect(items.length).toBeGreaterThanOrEqual(4);
      expect(items.length).toBeLessThanOrEqual(5);

      const seenQuestions = new Set<string>();
      for (const item of items) {
        expect(item.question.trim().length).toBeGreaterThan(5);
        expect(item.answer.trim().length).toBeGreaterThan(20);
        expect(seenQuestions.has(item.question)).toBe(false);
        seenQuestions.add(item.question);
      }
    }
  });

  it("provides unique cross-category links with hooks for all 7 genres", () => {
    expect(CROSS_CATEGORY_LINKS).toHaveLength(7);
    const ids = new Set(CROSS_CATEGORY_LINKS.map((l) => l.id));
    for (const genre of ALL_GENRES) {
      expect(ids.has(genre)).toBe(true);
    }
    for (const link of CROSS_CATEGORY_LINKS) {
      expect(link.href.startsWith("/")).toBe(true);
      expect(link.label.trim().length).toBeGreaterThan(0);
      expect(link.hook.trim().length).toBeGreaterThan(10);
    }
  });
});
