(() => {
  const copy = {
    en: {
      title: "Door swing", angle: "Opening angle", plan: "Top view", play: "Play swing",
      pause: "Pause", open: "Open door", close: "Close door",
      example: "Illustrative range. Check the model specifications for its opening angle.",
      model: "Opening range shown from the catalog specification.",
    },
    zh: {
      title: "门扇开启演示", angle: "开启角度", plan: "俯视图", play: "播放开合",
      pause: "暂停", open: "打开门扇", close: "关闭门扇",
      example: "此处为动作示意，实际开启角度请查看各型号规格。",
      model: "演示范围按目录中的型号规格显示。",
    },
    ar: {
      title: "حركة الباب", angle: "زاوية الفتح", plan: "منظر علوي", play: "تشغيل العرض",
      pause: "إيقاف مؤقت", open: "فتح الباب", close: "إغلاق الباب",
      example: "نطاق توضيحي. راجع مواصفات الموديل لمعرفة زاوية الفتح.",
      model: "نطاق الفتح المعروض حسب مواصفات الكتالوج.",
    },
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const panels = document.querySelectorAll("[data-door-swing]");

  for (const panel of panels) {
    const maximum = Number(panel.dataset.doorSwing);
    if (!Number.isInteger(maximum) || maximum < 1 || maximum > 180) continue;

    const initialAngle = Math.round(maximum * 0.38);
    panel.innerHTML = `
      <div class="swing-heading"><h2></h2><span class="swing-limit" dir="ltr">0°–${maximum}°</span></div>
      <div class="swing-visuals" dir="ltr" aria-hidden="true">
        <div class="swing-scene">
          <div class="swing-floor"></div>
          <div class="swing-frame"><div class="swing-leaf"><i></i></div></div>
          <div class="swing-pivot"></div>
        </div>
        <div class="swing-plan">
          <span></span>
          <div class="swing-dial"><i class="swing-plan-leaf"></i></div>
        </div>
      </div>
      <div class="swing-controls">
        <label class="swing-range">
          <span><b></b><output dir="ltr" aria-live="off"></output></span>
          <input type="range" dir="ltr" min="0" max="${maximum}" step="1" value="${initialAngle}">
        </label>
        <button type="button" class="swing-play"></button>
      </div>
      <p class="swing-note"></p>`;

    const range = panel.querySelector("input");
    const output = panel.querySelector("output");
    const button = panel.querySelector("button");
    let text;
    let angle = initialAngle;
    let frame = null;
    panel.style.setProperty("--swing-max", `${maximum}deg`);

    function updateButton() {
      if (reducedMotion.matches) {
        button.textContent = angle === maximum ? text.close : text.open;
      } else {
        button.textContent = frame === null ? text.play : text.pause;
      }
    }

    function translate() {
      text = copy[document.documentElement.lang.split("-")[0]] || copy.en;
      panel.querySelector("h2").textContent = text.title;
      panel.querySelector(".swing-range b").textContent = text.angle;
      range.setAttribute("aria-label", text.angle);
      panel.querySelector(".swing-plan span").textContent = text.plan;
      panel.querySelector(".swing-note").textContent = panel.hasAttribute("data-example") ? text.example : text.model;
      updateButton();
    }

    function draw(value) {
      angle = value;
      const rounded = Math.round(value);
      panel.style.setProperty("--swing-angle", `${value}deg`);
      range.value = rounded;
      range.setAttribute("aria-valuetext", `${rounded}°`);
      output.value = `${rounded}°`;
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      updateButton();
    }

    range.addEventListener("input", () => {
      stop();
      draw(Number(range.value));
      updateButton();
    });

    button.addEventListener("click", () => {
      if (reducedMotion.matches) {
        draw(angle === maximum ? 0 : maximum);
        updateButton();
        return;
      }
      if (frame !== null) {
        stop();
        return;
      }

      const from = angle;
      const start = performance.now();
      const openTime = Math.max(500, (1 - from / maximum) * 1250);
      const closeStart = openTime + 550;
      const closeTime = 2150;
      const ease = (progress) => (1 - Math.cos(Math.PI * progress)) / 2;

      function animate(now) {
        const elapsed = Math.max(0, now - start);
        if (elapsed >= closeStart + closeTime) {
          draw(0);
          stop();
          return;
        }

        const nextAngle = elapsed < closeStart
          ? from + (maximum - from) * ease(Math.min(elapsed / openTime, 1))
          : maximum * (1 - ease((elapsed - closeStart) / closeTime));
        draw(nextAngle);
        frame = requestAnimationFrame(animate);
      }

      frame = requestAnimationFrame(animate);
      updateButton();
    });

    translate();
    draw(initialAngle);
    panel.hidden = false;
    window.addEventListener("apex:languagechange", translate);
    reducedMotion.addEventListener("change", stop);
  }
})();
