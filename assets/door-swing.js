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
    const photo = panel.querySelector("img");
    panel.innerHTML = `
      <div class="swing-heading"><h2></h2><span class="swing-limit" dir="ltr">0°–${maximum}°</span></div>
      <div class="swing-visuals" dir="ltr" aria-hidden="true">
        <div class="swing-scene">
          <div class="swing-floor"></div>
          <div class="swing-frame"><div class="swing-leaf"><i></i></div></div>
          <div class="swing-pivot"></div>
        </div>
        <div class="swing-aside">
          <div class="swing-photo"></div>
          <div class="swing-plan">
            <span></span>
            <div class="swing-dial"><i class="swing-plan-leaf"></i></div>
          </div>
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

    const photoSlot = panel.querySelector(".swing-photo");
    if (photo) photoSlot.append(photo);
    else photoSlot.remove();

    const range = panel.querySelector("input");
    const output = panel.querySelector("output");
    const button = panel.querySelector("button");
    let text;
    let angle = initialAngle;
    let frame = null;
    let visible = false;
    let playing = true;
    let playback = null;
    const holdTime = 650;
    const closeTime = 2300;
    const closedTime = 900;
    const ease = (progress) => (1 - Math.cos(Math.PI * progress)) / 2;
    panel.style.setProperty("--swing-max", `${maximum}deg`);

    function updateButton() {
      if (reducedMotion.matches) {
        button.textContent = angle === maximum ? text.close : text.open;
      } else {
        button.textContent = playing ? text.pause : text.play;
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

    function animate(now) {
      playback.elapsed += playback.lastFrame === null ? 0 : now - playback.lastFrame;
      playback.lastFrame = now;
      const closeStart = playback.openTime + holdTime;
      const elapsed = playback.elapsed;

      if (elapsed < closeStart) {
        const progress = ease(Math.min(elapsed / playback.openTime, 1));
        draw(playback.from + (maximum - playback.from) * progress);
      } else if (elapsed < closeStart + closeTime) {
        draw(maximum * (1 - ease((elapsed - closeStart) / closeTime)));
      } else if (elapsed < closeStart + closeTime + closedTime) {
        draw(0);
      } else {
        draw(0);
        playback = { from: 0, openTime: 1550, elapsed: 0, lastFrame: now };
      }
      frame = requestAnimationFrame(animate);
    }

    function syncPlayback() {
      if (playing && visible && !document.hidden && !reducedMotion.matches) {
        if (frame === null) {
          playback ||= { from: angle, openTime: 1550, elapsed: 0, lastFrame: null };
          frame = requestAnimationFrame(animate);
        }
      } else if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
        playback.lastFrame = null;
      }
      updateButton();
    }

    range.addEventListener("input", () => {
      playing = false;
      syncPlayback();
      playback = null;
      draw(Number(range.value));
      updateButton();
    });

    button.addEventListener("click", () => {
      if (reducedMotion.matches) {
        draw(angle === maximum ? 0 : maximum);
        updateButton();
        return;
      }
      playing = !playing;
      if (playing) visible = true;
      syncPlayback();
    });

    translate();
    draw(initialAngle);
    panel.hidden = false;
    window.addEventListener("apex:languagechange", translate);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        syncPlayback();
      }, { threshold: 0.25 });
      observer.observe(panel);
    } else {
      visible = true;
      syncPlayback();
    }
  }
})();
