(() => {
  if (!("IntersectionObserver" in window)) return;

  const heroes = document.querySelectorAll(".factory-hero");
  for (const hero of heroes) {
    const observer = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle("hero-in-view", entry.intersectionRatio >= 0.35);
    }, { threshold: 0.35 });
    observer.observe(hero);
  }

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const targets = document.querySelectorAll("[data-scroll-drift]");
  if (!targets.length) return;

  const targetsByContainer = new Map(Array.from(targets, (element) => [element.parentElement, element]));
  const active = new Set();
  let frame = 0;

  function render() {
    frame = 0;
    const height = window.innerHeight;
    const offsets = Array.from(active, (element) => {
      const box = element.parentElement.getBoundingClientRect();
      const position = (box.top + box.height / 2) / height - 0.5;
      const limit = Number(element.dataset.scrollDrift);
      return [element, Math.max(-limit, Math.min(limit, position * limit))];
    });
    for (const [element, offset] of offsets) {
      element.style.setProperty("--drift-offset", `${offset.toFixed(1)}px`);
    }
  }

  function schedule() {
    if (!motion.matches && active.size && !frame) frame = requestAnimationFrame(render);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const element = targetsByContainer.get(entry.target);
      if (entry.isIntersecting) active.add(element);
      else active.delete(element);
    }
    schedule();
  }, { rootMargin: "50px 0px" });

  for (const container of targetsByContainer.keys()) observer.observe(container);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  motion.addEventListener("change", schedule);
})();
