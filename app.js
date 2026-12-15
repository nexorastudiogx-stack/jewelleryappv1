(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const menu = document.querySelector(".menu-toggle");
  const menuPanel = document.querySelector("#mobile-menu");
  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation");
    menuPanel.hidden = true;
  }
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") === "true";
    if (open) closeMenu();
    else {
      menu.setAttribute("aria-expanded", "true");
      menu.setAttribute("aria-label", "Close navigation");
      menuPanel.hidden = false;
    }
  });
  menuPanel.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => { if (innerWidth > 850) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
  document.querySelector("#year").textContent = new Date().getFullYear();

  const collections = {
    silver: {
      title: "Silver Jewellery",
      copy: "Explore 92.5 sterling silver designs for daily wear, gifting and traditional occasions. Contact us for current designs and availability.",
      items: ["Anklets · Payal", "Chains", "Rings", "Bracelets", "Jhumkas", "Pooja articles", "Toe rings · Metti"]
    },
    gold: {
      title: "Gold Jewellery",
      copy: "Discover traditional gold jewellery, from necklaces and hara to everyday chains and earrings. Enquire for available designs and current pricing.",
      items: ["Necklaces", "Gold hara", "Studs", "Jhumki", "Chains", "Bangles", "Mangalsutra", "Bracelets"]
    }
  };
  const dialog = document.querySelector("#collection-dialog");
  let lastTrigger;
  document.querySelectorAll("[data-collection]").forEach(button => button.addEventListener("click", () => {
    const data = collections[button.dataset.collection];
    if (!data) return;
    lastTrigger = button;
    document.querySelector("#dialog-title").textContent = data.title;
    document.querySelector("#dialog-copy").textContent = data.copy;
    document.querySelector("#dialog-items").replaceChildren(...data.items.map(item => {
      const span = document.createElement("span"); span.textContent = item; return span;
    }));
    document.querySelector("#dialog-enquire").href = "https://wa.me/919606496720?text=" +
      encodeURIComponent("Hello Panduranga Jewellery Works, I would like to enquire about " + data.title + ".");
    dialog.showModal();
  }));
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
  dialog.addEventListener("close", () => lastTrigger?.focus());

  if ("IntersectionObserver" in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
    document.documentElement.classList.add("motion-ready");
  }

  const steps = [...document.querySelectorAll(".note-step")];
  const noteImage = document.querySelector("#note-image");
  const notes = [
    ["assets/hero.jpg", "Illustrative gold temple necklace detail", "I / III", "Gold details"],
    ["assets/silver.jpg", "Illustrative sterling silver jewellery detail", "II / III", "Silver details"],
    ["assets/craft.jpg", "Illustration of a jeweller working at a bench", "III / III", "At the workbench"]
  ];
  let activeNote = 0, imageTimer;
  function activateNote(index) {
    if (index === activeNote) return;
    activeNote = index;
    steps.forEach((step, i) => step.classList.toggle("active", i === index));
    document.querySelectorAll("[data-note-select]").forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    const [src, alt, number, caption] = notes[index];
    clearTimeout(imageTimer);
    noteImage.classList.add("changing");
    imageTimer = setTimeout(() => {
      noteImage.src = src; noteImage.alt = alt;
      document.querySelector("#note-number").textContent = number;
      document.querySelector("#note-caption").textContent = caption;
      noteImage.classList.remove("changing");
    }, reduced.matches ? 0 : 180);
  }
  let scrollQueued = false;
  function updateNotes() {
    scrollQueued = false;
    if (innerWidth <= 850) return;
    const target = innerHeight * .56;
    let nearest = 0, distance = Infinity;
    steps.forEach((step, i) => {
      const r = step.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - target);
      if (d < distance) { distance = d; nearest = i; }
    });
    activateNote(nearest);
  }
  window.addEventListener("scroll", () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateNotes); }
  }, {passive: true});
  window.addEventListener("resize", updateNotes, {passive: true});
  document.querySelectorAll("[data-note-select]").forEach((button, i) => button.addEventListener("click", () => activateNote(i)));

  // A locally rendered, slowly rotating filigree of light.
  const canvas = document.querySelector("#jewel-dust");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  let width = 0, height = 0, dpr = 1, particles = [], frame = 0, last = 0;
  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0, visible = true;
  let mouseX = 0, mouseY = 0, mouseActive = false, lastDraw = 0;
  let seed = 78421;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const TAU = Math.PI * 2;
  function build() {
    particles = [];
    const count = width < 700 ? 7800 : 18000;
    for (let i = 0; i < count; i++) {
      const a = random() * TAU, mode = random();
      let r;
      if (mode < .24) r = .83 + (random() - .5) * .055;
      else if (mode < .42) r = .66 + (random() - .5) * .045;
      else if (mode < .68) r = .48 + .19 * Math.cos(a * 12) + (random() - .5) * .055;
      else if (mode < .82) r = .27 + .08 * Math.cos(a * 8) + (random() - .5) * .05;
      else if (mode < .90) r = .12 + (random() - .5) * .07;
      else r = Math.pow(random(), .65) * 1.2;
      particles.push({ a, r, phase: random() * TAU, size: .35 + random() * 1.25, alpha: .22 + random() * .72, band: Math.floor(random() * 3), dx: 0, dy: 0, vx: 0, vy: 0 });
    }
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); build();
    draw(0);
  }
  function draw(time) {
    const dt = lastDraw ? Math.min(2, Math.max(.5, (time - lastDraw) / 33.33)) : 1;
    lastDraw = time;
    ctx.clearRect(0, 0, width, height);
    pointerX += (targetX - pointerX) * .035;
    pointerY += (targetY - pointerY) * .035;
    const t = time * .001, radius = Math.min(width * .29, height * .43);
    const cx = width * .5 + pointerX * 12, cy = height * .51 + pointerY * 10;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.28);
    glow.addColorStop(0, "rgba(230,174,83,.12)");
    glow.addColorStop(.6, "rgba(180,117,43,.055)");
    glow.addColorStop(1, "rgba(100,68,29,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    const influence = width < 700 ? 75 : 125;
    if (mouseActive && !reduced.matches) {
      const light = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, influence);
      light.addColorStop(0, "rgba(255,218,145,.20)");
      light.addColorStop(.35, "rgba(226,169,83,.085)");
      light.addColorStop(1, "rgba(200,135,55,0)");
      ctx.fillStyle = light; ctx.fillRect(mouseX-influence, mouseY-influence, influence*2, influence*2);
    }
    const spin = t * .045;
    for (let band = 0; band < 3; band++) {
      ctx.fillStyle = ["#b57c37", "#e1af63", "#ffe1a1"][band];
      for (const p of particles) {
        if (p.band !== band) continue;
        const angle = p.a + spin * (1 + p.r * .12);
        const wave = Math.sin(p.phase + t * 1.35 + p.a * 3);
        const r = radius * (p.r + wave * .008);
        const baseX = cx + Math.cos(angle) * r;
        const baseY = cy + Math.sin(angle) * r * .95;
        if (!reduced.matches) {
          if (mouseActive) {
            const ax = baseX + p.dx - mouseX, ay = baseY + p.dy - mouseY;
            const distance = Math.sqrt(ax * ax + ay * ay);
            if (distance < influence && distance > .01) {
              const force = (1 - distance / influence) * 3.8 * dt;
              p.vx += (ax / distance - ay / distance * .36) * force;
              p.vy += (ay / distance + ax / distance * .36) * force;
            }
          }
          p.vx = (p.vx - p.dx * .024 * dt) * Math.pow(.83, dt);
          p.vy = (p.vy - p.dy * .024 * dt) * Math.pow(.83, dt);
          p.dx += p.vx * dt; p.dy += p.vy * dt;
        }
        const x = baseX + p.dx, y = baseY + p.dy;
        ctx.globalAlpha = p.alpha * (.75 + .25 * wave);
        ctx.fillRect(x, y, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }
  function tick(time) {
    if (visible && !reduced.matches && time - last > 30) { draw(time); last = time; }
    frame = requestAnimationFrame(tick);
  }
  function trackPointer(e) {
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
    mouseActive = mouseX >= 0 && mouseX <= r.width && mouseY >= 0 && mouseY <= r.height;
    targetX = ((e.clientX - r.left) / r.width - .5) * 2;
    targetY = ((e.clientY - r.top) / r.height - .5) * 2;
  }
  canvas.parentElement.addEventListener("pointermove", trackPointer, {passive:true});
  canvas.parentElement.addEventListener("pointerdown", trackPointer, {passive:true});
  function releasePointer() { mouseActive = false; targetX = 0; targetY = 0; }
  canvas.parentElement.addEventListener("pointerleave", releasePointer);
  canvas.parentElement.addEventListener("pointercancel", releasePointer);
  canvas.parentElement.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") releasePointer(); });
  window.addEventListener("blur", releasePointer);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {threshold: 0}).observe(canvas.parentElement);
  }
  window.addEventListener("resize", resize, {passive: true});
  reduced.addEventListener("change", () => { if (reduced.matches) draw(0); });
  resize();
  frame = requestAnimationFrame(tick);
})();
