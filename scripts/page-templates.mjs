import { SITE_URL } from "./catalog-utils.mjs";

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function jsonScript(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function pageScripts(rootPrefix) {
  return `<script src="${rootPrefix}assets/site-config.js?v=20260801a"></script>
  <script src="${rootPrefix}assets/tracking.js?v=20260801a" defer></script>
  <script src="${rootPrefix}assets/inquiry.js?v=20261213e" defer></script>`;
}

export function doorSwingAssets(rootPrefix) {
  return `<link rel="stylesheet" href="${rootPrefix}assets/door-swing.css?v=20261213c">
  <script src="${rootPrefix}assets/door-swing.js?v=20261213c" defer></script>`;
}

export function productSwingAngle(product) {
  if (!["floor-springs", "door-closers"].includes(product.category)) return 0;
  const match = /^(\d{1,3})°$/.exec(product.specifications.openingAngle || "");
  const angle = match ? Number(match[1]) : 0;
  return angle > 0 && angle <= 180 ? angle : 0;
}

export function doorSwingPanel(angle, { example = false, photo = "" } = {}) {
  const image = photo ? `<img src="${escapeHtml(photo)}" width="900" height="900" loading="lazy" decoding="async" alt="">` : "";
  return `<div class="door-swing" data-door-swing="${angle}"${example ? " data-example" : ""} hidden>${image}</div>`;
}

export function dimensionFigures(product, rootPrefix, language = "en") {
  if (!product.media.dimensions?.length) return "";
  const caption = language === "ar"
    ? "مخطط الأبعاد المرجعية. يُرجى تأكيد أبعاد التركيب قبل الطلب."
    : "Reference envelope. Confirm installation dimensions before ordering.";
  const alt = `${product.model} · ${product.specifications.dimensions}`;
  return product.media.dimensions.map((path) => `<figure class="catalog-dimension-figure">
    <img src="${rootPrefix}${escapeHtml(path)}" width="1000" height="560" loading="lazy" alt="${escapeHtml(alt)}">
    <figcaption>${caption}</figcaption>
  </figure>`).join("\n");
}

export function languageAlternates(englishUrl, arabicUrl = "") {
  if (!arabicUrl) return `<link rel="alternate" hreflang="en" href="${englishUrl}">
  <link rel="alternate" hreflang="x-default" href="${englishUrl}">`;
  return `<link rel="alternate" hreflang="en" href="${englishUrl}">
  <link rel="alternate" hreflang="ar" href="${arabicUrl}">
  <link rel="alternate" hreflang="x-default" href="${englishUrl}">`;
}

export function header(rootPrefix, current = "") {
  const productsCurrent = current === "products" ? ' aria-current="page"' : "";
  const featuredLabel = current === "featured"
    ? '<span data-t="featuredModels">Recommended models</span>'
    : "Recommended Models";
  const featuredCurrent = current === "featured" ? ' aria-current="page"' : "";
  const floorCurrent = current === "floor-springs" ? ' aria-current="page"' : "";
  return `<header class="site-header">
  <nav class="nav-shell" aria-label="Primary navigation">
    <a class="brand brand-logo" href="${rootPrefix}" aria-label="Apex Hardware"><img class="brand-logo-image" src="${rootPrefix}assets/apex-hardware-logo.png" width="560" height="430" alt="Apex Hardware"></a>
    <div class="desktop-nav">
      <a href="${rootPrefix}products/"${productsCurrent} data-t="navProducts">Products</a>
      <a href="${rootPrefix}products/featured/"${featuredCurrent}>${featuredLabel}</a>
      <a href="${rootPrefix}products/floor-springs/"${floorCurrent} data-t="navFloorSprings">Floor Springs</a>
      <a href="${rootPrefix}engineering/" data-t="engineering">Engineering</a>
      <a href="${rootPrefix}quality/" data-t="quality">Quality</a>
      <a href="${rootPrefix}#location" data-t="location">Location</a>
    </div>
    <div class="nav-actions">
      <label class="language-wrap">
        <span class="sr-only" data-t="selectLanguage">Select language</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z"></path></svg>
        <select id="language" aria-label="Select language"></select>
      </label>
      <a class="button button-small desktop-quote" href="${rootPrefix}#contact"><span data-t="quote">Get a quote</span></a>
      <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open navigation"><span></span><span></span></button>
    </div>
    <div class="mobile-menu" id="mobile-menu" hidden>
      <a href="${rootPrefix}products/" data-t="navProducts">Products</a>
      <a href="${rootPrefix}products/featured/"${featuredCurrent}>${featuredLabel}</a>
      <a href="${rootPrefix}products/floor-springs/" data-t="navFloorSprings">Floor Springs</a>
      <a href="${rootPrefix}engineering/" data-t="engineering">Engineering</a>
      <a href="${rootPrefix}quality/" data-t="quality">Quality</a>
      <a href="${rootPrefix}#location" data-t="location">Location</a>
      <a class="button" href="${rootPrefix}#contact"><span data-t="quote">Get a quote</span></a>
    </div>
  </nav>
</header>`;
}

export function footer(rootPrefix) {
  return `<footer class="site-footer">
  <div class="container footer-inner">
    <a class="brand brand-logo" href="${rootPrefix}" aria-label="Apex Hardware"><img class="brand-logo-image" src="${rootPrefix}assets/apex-hardware-logo.png" width="560" height="430" alt="Apex Hardware"></a>
    <p>Architectural hardware for projects worldwide.</p>
    <p>© 2026 Apex Hardware</p>
  </div>
</footer>`;
}

export function inquiry(rootPrefix, subject = "Product inquiry", { compact = false } = {}) {
  const encodedSubject = encodeURIComponent(subject);
  const whatsappText = encodeURIComponent(`Hello Apex Hardware, I am interested in ${subject}.`);
  const inquiryText = compact
    ? "Share the country, quantity and application. We will help confirm this model for your project."
    : "Share the application, dimensions and project requirements. We will help confirm the right product.";
  return `<section class="section contact-section catalog-contact" id="contact" aria-labelledby="catalog-contact-title">
  <div class="container">
    <div class="contact-card contact-card-form reveal">
      <div class="contact-copy">
        <p class="eyebrow" data-catalog-text="inquiryEyebrow">PROJECT INQUIRIES</p>
        <h2 id="catalog-contact-title" data-catalog-text="inquiryTitle">Build the right specification.</h2>
        <p${compact ? "" : ' data-catalog-text="inquiryText"'}>${inquiryText}</p>
        <div class="button-row">
          <a class="button button-secondary" href="mailto:985064609l@gmail.com?subject=${encodedSubject}"><span data-catalog-text="email">Email us</span><span aria-hidden="true">↗</span></a>
          <a class="text-link" href="https://wa.me/8618027164672?text=${whatsappText}" target="_blank" rel="noopener noreferrer"><span>Open WhatsApp directly</span><span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <form class="inquiry-form" data-subject="${escapeHtml(subject)}">
        <input type="hidden" name="product" value="${escapeHtml(subject)}">
        ${compact ? `<div class="form-grid">
          <label><span>Country / region *</span><input name="country" autocomplete="country-name" required></label>
          <label><span>Estimated quantity</span><input name="quantity" inputmode="numeric" placeholder="e.g. 100 sets"></label>
        </div>
        <label><span>Application *</span><textarea name="application" rows="4" required placeholder="Door type, project use, delivery destination and any specifications to confirm"></textarea></label>` : `<div class="form-grid">
          <label><span>Name *</span><input name="name" autocomplete="name" required></label>
          <label><span>Company</span><input name="company" autocomplete="organization"></label>
          <label><span>Country / region *</span><input name="country" autocomplete="country-name" required></label>
          <label><span>Estimated quantity</span><input name="quantity" inputmode="numeric" placeholder="e.g. 100 sets"></label>
        </div>
        <label><span>Door weight / width</span><input name="door" placeholder="e.g. 120 kg / 1100 mm"></label>
        <label><span>Project requirements *</span><textarea name="requirements" rows="4" required placeholder="Application, finish, delivery destination and any standards to confirm"></textarea></label>`}
        <button class="button" type="submit">Send inquiry via WhatsApp <span aria-hidden="true">→</span></button>
        <p class="form-note">Your details are only transferred when WhatsApp opens.</p>
        <p class="form-status" aria-live="polite"></p>
      </form>
    </div>
  </div>
</section>${floatingWhatsApp(subject)}`;
}

export function floatingWhatsApp(subject = "Apex Hardware product inquiry") {
  const text = encodeURIComponent(`Hello Apex Hardware, I am interested in ${subject}.`);
  return `<a class="floating-whatsapp" href="https://wa.me/8618027164672?text=${text}" target="_blank" rel="noopener noreferrer" aria-label="Contact Apex Hardware on WhatsApp"><span aria-hidden="true">WA</span><b>WhatsApp</b></a>`;
}

export function englishAdditionalSpecifications(specifications) {
  return Object.entries(specifications.otherVerifiedFields || {}).filter(
    ([label, value]) => label && value && !/\p{Script=Han}/u.test(`${label} ${value}`),
  );
}

export function productJsonLd(product, category) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title.en,
    image: product.media.main ? `${SITE_URL}/${product.media.main}` : undefined,
    sku: product.model || product.source.sourceId,
    brand: { "@type": "Brand", name: "Apex Hardware" },
    category: category.en,
    url: `${SITE_URL}/products/${category.slug}/${product.slug}.html`,
    additionalProperty: [],
  };
  const specs = product.specifications;
  const propertyMap = [
    ["Maximum door weight", specs.capacity ? `${specs.capacity} kg` : ""],
    ["Door width", specs.doorWidth],
    ["Dimensions", specs.dimensions],
    ["Net weight", specs.netWeight],
    ["Material", specs.material],
    ["Finish", specs.finish],
    ["Opening angle", specs.openingAngle],
    ["Glass thickness", specs.glassThickness],
    ["Hold-open function", specs.holdOpen === null ? "" : specs.holdOpen ? "Yes" : "No"],
    ...englishAdditionalSpecifications(specs),
  ];
  propertyMap.forEach(([name, value]) => {
    if (value) data.additionalProperty.push({ "@type": "PropertyValue", name, value });
  });
  if (!data.additionalProperty.length) delete data.additionalProperty;
  return data;
}

export function breadcrumbs(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
