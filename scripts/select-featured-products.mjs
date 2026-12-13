import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const products = JSON.parse(await readFile(join(root, "data", "products.json"), "utf8"));
const categoryRanks = new Map();
const selectedModels = new Set();
const selected = [];

for (const product of products) {
  const model = product.model.trim().toUpperCase();
  if (!model || selectedModels.has(model)) continue;

  selectedModels.add(model);
  const rank = (categoryRanks.get(product.category) || 0) + 1;
  categoryRanks.set(product.category, rank);
  selected.push({
    id: product.id,
    slug: product.slug,
    category: product.category,
    model: product.model,
    rankInCategory: rank,
  });
}

await writeFile(join(root, "data", "featured-products.json"), `${JSON.stringify({
  generatedFrom: "data/products.json",
  products: selected,
}, null, 2)}\n`);
console.log(JSON.stringify({ featuredProducts: selected.length }, null, 2));
