import { readFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const products = JSON.parse(await readFile(join(root, "data", "products.json"), "utf8"));
const errors = [];
let titleCapacityChecks = 0;

function capacityFromTitle(title = "") {
  const match = String(title).match(/(?:up to|maximum|最大)\s*(\d{2,3})\s*kg/i);
  return match ? Number(match[1]) : null;
}

for (const product of products) {
  const capacities = [
    capacityFromTitle(product.title?.en),
    capacityFromTitle(product.title?.zh),
  ].filter(Boolean);

  if (capacities.length) {
    titleCapacityChecks += 1;
    const uniqueCapacities = [...new Set(capacities)];
    if (uniqueCapacities.length > 1) {
      errors.push(`Conflicting localized title capacities: ${product.id}`);
    } else if (product.specifications?.capacity !== uniqueCapacities[0]) {
      errors.push(`Title/specification capacity mismatch: ${product.id} (${uniqueCapacities[0]} kg vs ${product.specifications?.capacity || "missing"})`);
    }
  }

  const material = product.specifications?.material || "";
  if (/[\u3400-\u9fff]/u.test(material)) {
    errors.push(`Non-English public material value: ${product.id} (${material})`);
  }

  if (product.specifications?.capacity && product.missingFields?.includes("capacity")) {
    errors.push(`Capacity still marked missing: ${product.id}`);
  }
}

console.log(JSON.stringify({
  products: products.length,
  titleCapacityChecks,
  errors: errors.length,
}, null, 2));

if (errors.length) {
  console.error(errors.slice(0, 100).join("\n"));
  process.exitCode = 1;
}
