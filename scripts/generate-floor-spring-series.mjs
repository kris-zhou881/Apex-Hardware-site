import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const products = JSON.parse(await readFile(join(root, "data", "products.json"), "utf8"));
const staticStart = "<!-- FLOOR_SPRING_STATIC_START -->";
const staticEnd = "<!-- FLOOR_SPRING_STATIC_END -->";

function hasValue(value) {
  return value !== "" && value !== null && value !== undefined && value !== false;
}

function recordScore(product) {
  const specifications = product.specifications || {};
  const structured = [
    "capacity",
    "doorWidth",
    "dimensions",
    "material",
    "finish",
    "openingAngle",
    "glassThickness",
  ].filter((key) => hasValue(specifications[key])).length;
  const additional = Object.keys(specifications.otherVerifiedFields || {}).length;
  return structured * 100 + additional;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const representatives = new Map();
for (const product of products) {
  const capacity = product.specifications?.capacity;
  const model = String(product.model || "").trim();
  if (
    product.category !== "floor-springs" ||
    !Number.isFinite(capacity) ||
    !model ||
    !product.media?.main
  ) {
    continue;
  }
  const key = `${capacity}:${model.toUpperCase()}`;
  const current = representatives.get(key);
  if (!current || recordScore(product) > recordScore(current)) {
    representatives.set(key, product);
  }
}

const rankedRepresentatives = [...representatives.values()].sort((a, b) =>
  recordScore(b) - recordScore(a) ||
  a.specifications.capacity - b.specifications.capacity ||
  a.model.localeCompare(b.model, "en", { numeric: true }),
);
const bestByCapacity = new Map();
for (const product of rankedRepresentatives) {
  if (!bestByCapacity.has(product.specifications.capacity)) {
    bestByCapacity.set(product.specifications.capacity, product);
  }
}
const selectedIds = new Set([...bestByCapacity.values()].map((product) => product.id));
const selectedProducts = [...bestByCapacity.values()];
for (const product of rankedRepresentatives) {
  if (selectedProducts.length >= 12) break;
  if (!selectedIds.has(product.id)) {
    selectedProducts.push(product);
    selectedIds.add(product.id);
  }
}

const variants = selectedProducts
  .sort((a, b) => {
    const capacityDifference = a.specifications.capacity - b.specifications.capacity;
    return capacityDifference || a.model.localeCompare(b.model, "en", { numeric: true });
  })
  .map((product) => {
    const specifications = product.specifications;
    return {
      key: `catalog-${product.source.sourceId}`,
      model: product.model,
      capacity: specifications.capacity,
      weight: `${specifications.capacity} kg`,
      width: specifications.doorWidth || "",
      angle: specifications.openingAngle || "",
      size: specifications.dimensions || "",
      material: specifications.material || "",
      use: product.applications?.filter(Boolean).join(", ") || "",
      position: product.title.en,
      image: `../../${product.media.main}`,
      href: `${product.slug}.html`,
      sourceId: product.source.sourceId,
    };
  });

if (variants.length !== 12 || Math.max(...variants.map((variant) => variant.capacity)) !== 600) {
  throw new Error(`Expected 12 floor-spring models covering up to 600 kg; received ${variants.length}.`);
}

const output = `window.APEX_FLOOR_SPRING_MODELS = ${JSON.stringify(variants, null, 2)};\n`;
await writeFile(join(root, "assets", "floor-spring-models.js"), output);

const staticCards = variants.map((variant) => `<article class="product-card">
  <div class="product-card-media"><img src="${escapeHtml(variant.image)}" width="896" height="896" loading="lazy" decoding="async" alt="Apex Hardware hydraulic floor spring — ${escapeHtml(variant.model)}"></div>
  <div class="model-switcher"><span class="model-switcher-label">Model</span><div class="model-switcher-options"><span class="model-switch-button" aria-current="true">${escapeHtml(variant.model)}</span></div></div>
  <h2>Up to ${variant.capacity} kg</h2>
  <p>${escapeHtml(variant.position)}</p>
  <dl class="card-specs"><div><dt>Maximum door weight</dt><dd>${escapeHtml(variant.weight)}</dd></div><div><dt>Recommended door width</dt><dd>${escapeHtml(variant.width || "Contact us to confirm")}</dd></div><div><dt>Recommended application</dt><dd>${escapeHtml(variant.use || "Contact us to confirm")}</dd></div></dl>
  <div class="product-card-actions"><a class="button" href="${escapeHtml(variant.href)}"><span>View details</span><span aria-hidden="true">→</span></a></div>
</article>`).join("\n");
const seriesPagePath = join(root, "products", "floor-springs", "index.html");
const seriesPage = await readFile(seriesPagePath, "utf8");
if (!seriesPage.includes(staticStart) || !seriesPage.includes(staticEnd)) {
  throw new Error("Floor spring static card markers are missing.");
}
const updatedSeriesPage = seriesPage.replace(
  new RegExp(`${staticStart}[\\s\\S]*?${staticEnd}`),
  `${staticStart}\n${staticCards}\n${staticEnd}`,
);
await writeFile(seriesPagePath, updatedSeriesPage);

console.log(JSON.stringify({
  floorSpringModels: variants.length,
  maximumCapacity: Math.max(...variants.map((variant) => variant.capacity)),
}, null, 2));
