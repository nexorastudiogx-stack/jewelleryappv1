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
  const dialogImage = document.querySelector("#dialog-image");
  let lastTrigger;
  document.querySelectorAll("[data-collection]").forEach(button => button.addEventListener("click", () => {
    const data = collections[button.dataset.collection];
    if (!data) return;
    lastTrigger = button;
    dialogImage.hidden = true;
    document.querySelector("#dialog-items").hidden = false;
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

  const products = window.PANDURANGA_PRODUCTS || [];
  const grid = document.querySelector("#product-grid");
  const more = document.querySelector("#more-products");
  let filter = "All", expanded = false;
  function showProduct(product, trigger) {
    lastTrigger = trigger;
    dialogImage.src = "assets/products/" + product.file;
    dialogImage.alt = product.name;
    dialogImage.hidden = false;
    document.querySelector("#dialog-title").textContent = product.name;
    document.querySelector("#dialog-copy").textContent = product.metal === "Silver" ?
      "Sterling silver jewellery. Enquire for available sizes and designs." :
      "Traditional gold jewellery. Enquire for available sizes and designs.";
    document.querySelector("#dialog-items").hidden = true;
    document.querySelector("#dialog-enquire").href = "https://wa.me/919606496720?text=" +
      encodeURIComponent("Hello Panduranga Jewellery Works, I would like to enquire about " + product.name + ".");
    dialog.showModal();
  }
  function renderProducts() {
    const matches = products.filter(p => filter === "All" || p.metal === filter);
    const shown = expanded ? matches : matches.slice(0, 8);
    grid.replaceChildren(...shown.map(product => {
      const card = document.createElement("article"); card.className = "product-card";
      const button = document.createElement("button"); button.type = "button"; button.className = "product-open";
      button.setAttribute("aria-label", "View " + product.name);
      const image = document.createElement("img");
      image.src = "assets/products/" + product.file; image.alt = product.name; image.loading = "lazy";
      const arrow = document.createElement("span"); arrow.className = "product-arrow"; arrow.textContent = "↗";
      button.append(image, arrow);
      const meta = document.createElement("p"); meta.className = "product-metal"; meta.textContent = product.metal;
      const title = document.createElement("h4"); title.textContent = product.name;
      button.addEventListener("click", () => showProduct(product, button));
      card.append(button, meta, title); return card;
    }));
    more.hidden = matches.length <= 8;
    more.innerHTML = expanded ? "Show fewer pieces <span>↑</span>" : "View all pieces <span>↓</span>";
    more.setAttribute("aria-expanded", String(expanded));
  }
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
    filter = button.dataset.filter; expanded = false;
    document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    renderProducts();
  }));
  more.addEventListener("click", () => { expanded = !expanded; renderProducts(); });
  renderProducts();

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

  // The jewellery study responds gently to a hand or pointer without adding a cursor.
  const study = document.querySelector(".notes-visual");
  const shimmer = document.createElement("canvas");
  shimmer.className = "study-shimmer"; shimmer.setAttribute("aria-hidden", "true"); study.append(shimmer);
  const sc = shimmer.getContext("2d");
  if (sc && !reduced.matches) {
    let sw = 0, sh = 0, mx = -1000, my = -1000, hovering = false, studyVisible = false;
    const dust = Array.from({length: 330}, () => ({
      x: Math.random(), y: Math.random(), dx: 0, dy: 0, vx: 0, vy: 0,
      size: .5 + Math.random() * 1.3, phase: Math.random() * Math.PI * 2
    }));
    function sizeStudy() {
      const r = study.getBoundingClientRect(); sw = r.width; sh = r.height;
      const scale = Math.min(devicePixelRatio || 1, 2);
      shimmer.width = sw * scale; shimmer.height = sh * scale;
      sc.setTransform(scale, 0, 0, scale, 0, 0);
    }
    study.addEventListener("pointermove", e => {
      const r = study.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; hovering = true;
    }, {passive:true});
    ["pointerleave","pointercancel","pointerup"].forEach(type => study.addEventListener(type, () => { hovering = false; }));
    new IntersectionObserver(e => { studyVisible = e[0].isIntersecting; }).observe(study);
    function paintStudy(time) {
      if (studyVisible) {
        sc.clearRect(0, 0, sw, sh);
        for (const p of dust) {
          const x = p.x * sw + Math.sin(time * .0007 + p.phase) * 9;
          const y = p.y * sh + Math.cos(time * .0008 + p.phase) * 9;
          const ax = x + p.dx - mx, ay = y + p.dy - my, d = Math.sqrt(ax*ax + ay*ay);
          if (hovering && d > .1 && d < 85) {
            const f = (1-d/85)*2.5; p.vx += ax/d*f; p.vy += ay/d*f;
          }
          p.vx = (p.vx - p.dx*.035)*.82; p.vy = (p.vy - p.dy*.035)*.82;
          p.dx += p.vx; p.dy += p.vy;
          sc.fillStyle = "rgba(255,214,143," + (.18 + .16*Math.sin(time*.0016+p.phase)) + ")";
          sc.fillRect(x+p.dx, y+p.dy, p.size, p.size);
        }
      }
      requestAnimationFrame(paintStudy);
    }
    new ResizeObserver(sizeStudy).observe(study); sizeStudy(); requestAnimationFrame(paintStudy);
  }
  const thread = document.querySelector(".craft-thread path");
  if (thread && !reduced.matches) {
    function drawThread() {
      const r = thread.closest(".craft-thread").getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .75)));
      thread.style.strokeDashoffset = String(1 - progress);
    }
    window.addEventListener("scroll", drawThread, {passive:true}); drawThread();
  }

  // Gold dust moves behind the enquiry section, leaving its controls clear.
  const contactCanvas = document.querySelector("#contact-dust");
  const contactSection = document.querySelector("#contact");
  const contactCtx = contactCanvas?.getContext("2d");
  if (contactCtx && contactSection) {
    let cw = 0, ch = 0, contactVisible = false, contactFrame = 0;
    let mx = -1000, my = -1000, interacting = false, phaseShift = 0;
    let dots = [];
    function sizeContact() {
      const box = contactCanvas.getBoundingClientRect();
      cw = box.width; ch = box.height;
      const scale = Math.min(devicePixelRatio || 1, 2);
      contactCanvas.width = Math.round(cw * scale);
      contactCanvas.height = Math.round(ch * scale);
      contactCtx.setTransform(scale, 0, 0, scale, 0, 0);
      dots = Array.from({length: cw < 700 ? 1600 : 4600}, (_, i) => {
        const a = Math.random() * Math.PI * 2, mode = Math.random();
        const r = mode < .28 ? .86 + (Math.random()-.5)*.035 :
          mode < .48 ? .66 + (Math.random()-.5)*.035 :
          mode < .78 ? .46 + .19*Math.cos(6*a) + (Math.random()-.5)*.04 :
          .12 + Math.random()*.84;
        return { side: i % 2 ? -1 : 1, a, r, phase: Math.random() * Math.PI * 2,
          size: .5 + Math.random() * 1.45, dx: 0, dy: 0, vx: 0, vy: 0 };
      });
      if (reduced.matches) paintContact(0);
    }
    function paintContact(time) {
      contactCtx.clearRect(0, 0, cw, ch);
      const t = time * .001 + phaseShift;
      const radius = Math.min(ch * .52, cw * .32);
      contactCtx.fillStyle = "#e8bc74";
      for (const p of dots) {
        const a = p.a + t * .09 * p.side;
        const ripple = 1 + .025 * Math.sin(a * 6 + t * .6);
        const x = cw * (p.side < 0 ? .10 : .90) + Math.cos(a) * p.r * radius * ripple;
        const y = ch * .5 + Math.sin(a) * p.r * radius * ripple;
        if (!reduced.matches) {
          const ax = x + p.dx - mx, ay = y + p.dy - my, d2 = ax*ax + ay*ay;
          if (interacting && d2 > 1 && d2 < 8100) {
            const d = Math.sqrt(d2), f = (1-d/90)*2.8;
            p.vx += ax/d*f; p.vy += ay/d*f;
          }
          p.vx = (p.vx - p.dx*.035)*.82; p.vy = (p.vy - p.dy*.035)*.82;
          p.dx += p.vx; p.dy += p.vy;
        }
        contactCtx.globalAlpha = .38 + .29 * Math.sin(t*1.8 + p.phase);
        contactCtx.fillRect(x+p.dx, y+p.dy, p.size, p.size);
      }
      contactCtx.globalAlpha = 1;
    }
    function contactTick(time) {
      contactFrame = 0;
      if (!contactVisible) return;
      paintContact(time);
      if (!reduced.matches) contactFrame = requestAnimationFrame(contactTick);
    }
    function startContact() {
      if (!contactFrame && contactVisible) contactFrame = requestAnimationFrame(contactTick);
    }
    contactSection.addEventListener("pointermove", e => {
      const box = contactCanvas.getBoundingClientRect();
      mx = e.clientX-box.left; my = e.clientY-box.top; interacting = true;
    }, {passive:true});
    ["pointerleave","pointercancel","pointerup"].forEach(type => contactSection.addEventListener(type, () => { interacting = false; }));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        contactVisible = entries[0].isIntersecting;
        if (contactVisible) startContact();
        else if (contactFrame) { cancelAnimationFrame(contactFrame); contactFrame = 0; }
      }).observe(contactSection);
    } else { contactVisible = true; startContact(); }
    window.addEventListener("resize", () => { sizeContact(); startContact(); }, {passive:true});
    sizeContact();
  }

  // A locally rendered, slowly rotating filigree of light.
  const canvas = document.querySelector("#jewel-dust");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  let width = 0, height = 0, dpr = 1, particles = [], frame = 0, last = 0;
  let visible = true, mouseX = -1000, mouseY = -1000, mouseActive = false, lastDraw = 0;
  let shapeIndex = 0, morphStart = -Infinity, lastMorph = -Infinity, morphing = false;
  let lastMorphX = -1000, lastMorphY = -1000;
  const shapeNames = ["Mandala", "Lotus", "Diamond", "Pendant", "Star"];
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
      const c = Math.cos(a), s = Math.sin(a);
      const flower = r * (.72 + .28 * Math.cos(5*a));
      const diamond = r * 1.08 / (Math.abs(c) + Math.abs(s));
      const star = r * (.65 + .35 * Math.pow((1 + Math.cos(8*a))/2, 3));
      const shapes = [
        [r*c, r*s*.95],
        [flower*c, flower*s],
        [diamond*c, diamond*s],
        [r*c*(.72 + .24*s), r*s*1.08],
        [star*c, star*s]
      ];
      const [x,y] = shapes[shapeIndex];
      particles.push({ r, shapes, x, y, fromX:x, fromY:y, size: .35 + random() * 1.25, alpha: .22 + random() * .72, band: Math.floor(random() * 3), dx: 0, dy: 0, vx: 0, vy: 0 });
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
    const t = time * .001, radius = Math.min(width * .29, height * .43);
    const cx = width * .5, cy = height * .51;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.28);
    glow.addColorStop(0, "rgba(230,174,83,.12)");
    glow.addColorStop(.6, "rgba(180,117,43,.055)");
    glow.addColorStop(1, "rgba(100,68,29,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    const spin = t * .045, cosSpin = Math.cos(spin), sinSpin = Math.sin(spin);
    const progress = morphing ? Math.min(1, Math.max(0, (time - morphStart) / 1450)) : 1;
    const ease = progress < .5 ? 4*progress*progress*progress : 1-Math.pow(-2*progress+2,3)/2;
    if (progress >= 1) morphing = false;
    for (let band = 0; band < 3; band++) {
      ctx.fillStyle = ["#b57c37", "#e1af63", "#ffe1a1"][band];
      for (const p of particles) {
        if (p.band !== band) continue;
        const [tx, ty] = p.shapes[shapeIndex];
        p.x = p.fromX + (tx - p.fromX) * ease;
        p.y = p.fromY + (ty - p.fromY) * ease;
        const wave = Math.sin(t * 1.35 + p.r * 16 + p.x * 5);
        const baseX = cx + (p.x*cosSpin - p.y*sinSpin) * radius + wave*1.2;
        const baseY = cy + (p.x*sinSpin + p.y*cosSpin) * radius + wave*1.2;
        if (!reduced.matches) {
          if (mouseActive) {
            const ax = baseX + p.dx - mouseX, ay = baseY + p.dy - mouseY;
            const squared = ax * ax + ay * ay, range = width < 700 ? 75 : 125;
            if (squared > .001 && squared < range * range) {
              const distance = Math.sqrt(squared), force = (1 - distance / range) * 4.6 * dt;
              p.vx += (ax / distance - ay / distance * .4) * force;
              p.vy += (ay / distance + ax / distance * .4) * force;
            }
          }
          p.vx = (p.vx - p.dx * .024 * dt) * .83;
          p.vy = (p.vy - p.dy * .024 * dt) * .83;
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
  function trackParticles(e) {
    const r = canvas.getBoundingClientRect();
    mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
    mouseActive = mouseX >= 0 && mouseX <= r.width && mouseY >= 0 && mouseY <= r.height;
    const now = performance.now();
    if (e.type === "pointermove" && now - lastMorph > 2400 &&
      Math.hypot(mouseX-lastMorphX, mouseY-lastMorphY) > 160) changeShape(now);
  }
  function changeShape(now = performance.now()) {
    if (reduced.matches || now - lastMorph < 700) return;
    particles.forEach(p => { p.fromX = p.x; p.fromY = p.y; });
    shapeIndex = (shapeIndex + 1) % shapeNames.length;
    morphStart = now; lastMorph = now; morphing = true;
    lastMorphX = mouseX; lastMorphY = mouseY;
    document.querySelector("#shape-indicator").textContent =
      String(shapeIndex + 1).padStart(2, "0") + " / 05 · " + shapeNames[shapeIndex];
  }
  function releaseParticles() { mouseActive = false; }
  canvas.parentElement.addEventListener("pointerenter", e => { trackParticles(e); changeShape(); }, {passive:true});
  canvas.parentElement.addEventListener("pointermove", trackParticles, {passive:true});
  canvas.parentElement.addEventListener("pointerdown", e => { trackParticles(e); changeShape(); }, {passive:true});
  canvas.parentElement.addEventListener("pointerleave", releaseParticles);
  canvas.parentElement.addEventListener("pointercancel", releaseParticles);
  canvas.parentElement.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") releaseParticles(); });
  window.addEventListener("blur", releaseParticles);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {threshold: 0}).observe(canvas.parentElement);
  }
  window.addEventListener("resize", resize, {passive: true});
  reduced.addEventListener("change", () => { if (reduced.matches) draw(0); });
  resize();
  frame = requestAnimationFrame(tick);
})();
