import { readFileSync } from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve(process.cwd(), "src/data");
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CATALOG_SPECS = [
  {
    file: "printers.json",
    categorySlug: "printers",
    requiredProductFields: [
      "inkSystem",
      "inkModel",
      "monoCostPerPage",
      "colorCostPerPage",
      "activePowerWatts",
      "standbyPowerWatts",
    ],
  },
  {
    file: "humidifiers.json",
    categorySlug: "humidifiers",
    requiredProductFields: [
      "humidifierType",
      "prefabAreaTatami",
      "standardPowerWatts",
      "ecoPowerWatts",
      "annualConsumableCost",
    ],
  },
  {
    file: "microwaves.json",
    categorySlug: "microwaves",
    requiredProductFields: ["microwaveType", "capacityL", "annualKwh"],
  },
  {
    file: "earbuds.json",
    categorySlug: "earbuds",
    requiredProductFields: [
      "priceTier",
      "rankInTier",
      "formFactor",
      "singleBatteryHours",
      "caseBatteryHours",
    ],
  },
  {
    file: "vacuums.json",
    categorySlug: "vacuums",
    requiredProductFields: [
      "priceTier",
      "rankInTier",
      "collectionType",
      "stickWeightKg",
      "runtimeMinutes",
      "kwhPerCharge",
      "annualConsumableCost",
    ],
  },
  {
    file: "aircons.json",
    categorySlug: "aircons",
    requiredProductFields: [
      "roomSizeTatami",
      "rankInSize",
      "voltage",
      "plugType",
      "annualKwh",
      "apf",
      "energyAchievementPct",
    ],
  },
  {
    file: "airPurifiers.json",
    categorySlug: "air-purifiers",
    requiredProductFields: [
      "roomClass",
      "rankInClass",
      "maxAreaTatami",
      "purifierType",
      "powerWattsSilent",
      "powerWattsStandard",
      "powerWattsTurbo",
      "annualConsumableCost",
    ],
  },
];

function isValidIsoDate(value) {
  if (typeof value !== "string" || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

const errors = [];
const idSetsByCategory = new Map();

for (const spec of CATALOG_SPECS) {
  const fullPath = path.join(DATA_DIR, spec.file);
  let data;
  try {
    data = JSON.parse(readFileSync(fullPath, "utf8"));
  } catch (err) {
    errors.push(`[${spec.file}] JSON parse failed: ${err.message}`);
    continue;
  }

  for (const field of ["category", "categorySlug", "lastUpdated", "disclaimer"]) {
    if (!isNonEmptyString(data[field])) {
      errors.push(`[${spec.file}] Missing or empty top-level field: ${field}`);
    }
  }

  if (data.categorySlug !== spec.categorySlug) {
    errors.push(
      `[${spec.file}] Expected categorySlug="${spec.categorySlug}", got "${data.categorySlug}"`
    );
  }

  if (!isValidIsoDate(data.lastUpdated)) {
    errors.push(
      `[${spec.file}] Invalid lastUpdated date (expected YYYY-MM-DD): ${data.lastUpdated}`
    );
  }

  if (!data.defaultSimulation || typeof data.defaultSimulation !== "object") {
    errors.push(`[${spec.file}] Missing defaultSimulation object`);
  }

  if (!Array.isArray(data.products) || data.products.length === 0) {
    errors.push(`[${spec.file}] products must be a non-empty array`);
    continue;
  }

  const ids = new Set();
  for (const [idx, product] of data.products.entries()) {
    const label = `[${spec.file} #${idx + 1} (${product?.id ?? "unknown"})]`;

    for (const f of ["id", "name", "brand", "searchKeyword", "specSourceNote"]) {
      if (!isNonEmptyString(product?.[f])) {
        errors.push(`${label} Missing or empty field: ${f}`);
      }
    }

    if (isNonEmptyString(product?.id)) {
      if (ids.has(product.id)) {
        errors.push(`${label} Duplicate product id: ${product.id}`);
      }
      ids.add(product.id);
    }

    if (
      typeof product?.upfrontPrice !== "number" ||
      !Number.isFinite(product.upfrontPrice) ||
      product.upfrontPrice <= 0
    ) {
      errors.push(
        `${label} upfrontPrice must be a positive number, got: ${product?.upfrontPrice}`
      );
    }

    if (!Array.isArray(product?.bestFor) || product.bestFor.length === 0) {
      errors.push(`${label} bestFor must be a non-empty array`);
    }
    if (!Array.isArray(product?.cons) || product.cons.length === 0) {
      errors.push(`${label} cons must be a non-empty array`);
    }

    for (const field of spec.requiredProductFields) {
      if (
        product?.[field] === undefined ||
        product?.[field] === null ||
        product?.[field] === ""
      ) {
        errors.push(`${label} Missing required category field: ${field}`);
      }
    }
  }

  idSetsByCategory.set(spec.categorySlug, ids);
  console.log(
    `OK  ${spec.file}: ${data.products.length} products, lastUpdated=${data.lastUpdated}`
  );
}

// Also validate comparePages.json references against catalogs
const comparePath = path.join(DATA_DIR, "comparePages.json");
try {
  const compare = JSON.parse(readFileSync(comparePath, "utf8"));
  if (!isValidIsoDate(compare.lastUpdated)) {
    errors.push(
      `[comparePages.json] Invalid lastUpdated date: ${compare.lastUpdated}`
    );
  }
  const slugs = new Set();
  for (const page of compare.pages ?? []) {
    if (!isNonEmptyString(page.slug) || slugs.has(page.slug)) {
      errors.push(`[comparePages.json] Invalid or duplicate slug: ${page.slug}`);
    }
    slugs.add(page.slug);
    const catIds = idSetsByCategory.get(page.category);
    if (!catIds) {
      errors.push(
        `[comparePages.json:${page.slug}] Unknown category: ${page.category}`
      );
      continue;
    }
    for (const pid of page.productIds ?? []) {
      if (!catIds.has(pid)) {
        errors.push(
          `[comparePages.json:${page.slug}] Missing productId "${pid}" in ${page.category}.json`
        );
      }
    }
  }
  console.log(
    `OK  comparePages.json: ${(compare.pages ?? []).length} pages, lastUpdated=${compare.lastUpdated}`
  );
} catch (err) {
  errors.push(`[comparePages.json] JSON parse failed: ${err.message}`);
}

if (errors.length > 0) {
  console.error("\nCatalog validation FAILED:");
  for (const err of errors) {
    console.error("  - " + err);
  }
  process.exit(1);
}

console.log("\nAll catalog JSON files passed validation.");
