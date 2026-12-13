import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const dataPath = join(root, "data", "products.json");
const products = JSON.parse(await readFile(dataPath, "utf8"));

const materialReplacements = new Map([
  ["45# Steel", "45# steel"],
  ["45# 钢", "45# steel"],
  ["铝, 钢", "Aluminum, steel"],
  ["镁铝合金, stainless steel", "Magnesium-aluminum alloy, stainless steel"],
  ["304不锈钢", "304 stainless steel"],
  ["镁铝合金, 不锈钢", "Magnesium-aluminum alloy, stainless steel"],
  ["铁/304不锈钢", "Iron / 304 stainless steel"],
]);

function capacityFromTitle(title = "") {
  const match = String(title).match(/(?:up to|maximum)\s+(\d{2,3})\s*kg/i);
  return match ? Number(match[1]) : null;
}

let capacityCorrections = 0;
let materialCorrections = 0;
let titleCorrections = 0;

for (const product of products) {
  const titleCapacity = capacityFromTitle(product.title?.en);
  if (titleCapacity && product.specifications.capacity !== titleCapacity) {
    product.specifications.capacity = titleCapacity;
    product.missingFields = (product.missingFields || []).filter((field) => field !== "capacity");
    capacityCorrections += 1;
  }

  const currentMaterial = product.specifications?.material || "";
  const normalizedMaterial = materialReplacements.get(currentMaterial);
  if (normalizedMaterial && normalizedMaterial !== currentMaterial) {
    product.specifications.material = normalizedMaterial;
    materialCorrections += 1;
  }

  const categoryName = product.category === "floor-springs" ? "Hydraulic Floor Spring" : "Glass Door Lock";
  const genericTitle = product.title.en === categoryName || product.title.en.startsWith(`${categoryName} · Up to `);
  if (!product.model || !["floor-springs", "door-locks"].includes(product.category) || !genericTitle) continue;

  const titleParts = [`${product.model} ${categoryName}`];
  if (product.category === "floor-springs" && product.specifications.capacity) {
    titleParts.push(`Up to ${product.specifications.capacity} kg`);
  }
  if (product.category === "floor-springs") {
    const applications = (product.applications || []).filter((value) => ["Glass doors", "Timber doors", "Metal doors", "Fire doors"].includes(value));
    if (applications.length) titleParts.push(applications.join(" / "));
  }
  product.title.en = titleParts.join(" · ");
  titleCorrections += 1;
}

await writeFile(dataPath, `${JSON.stringify(products, null, 2)}\n`);
console.log(JSON.stringify({
  products: products.length,
  capacityCorrections,
  materialCorrections,
  titleCorrections,
}, null, 2));
