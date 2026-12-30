(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // mobile menu
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }));

  // scroll progress + header state + scroll parallax
  const bar = document.getElementById("progressBar");
  const top = document.querySelector(".top");
  const heroArt = document.getElementById("heroArt");
  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")";
    top.classList.toggle("scrolled", window.scrollY > 20);
    if (!reduce) {
      const y = window.scrollY;
      if (heroArt && y < window.innerHeight * 1.4) {
        heroArt.style.translate = "0 " + (y * 0.08) + "px";
        heroArt.style.opacity = String(Math.max(0.25, 1 - y / (window.innerHeight * 1.3)));
      }
      parallaxEls.forEach(el => {
        const r = el.getBoundingClientRect();
        const mid = r.top + r.height / 2 - window.innerHeight / 2;
        const k = parseFloat(el.dataset.parallax) || 0.08;
        const img = el.querySelector("img");
        if (img) img.style.transform = "translateY(" + (-mid * k).toFixed(1) + "px)";
      });
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // reveals
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
      const idx = sibs.indexOf(el);
      if (idx > 0) el.style.setProperty("--d", Math.min(idx * 0.09, 0.45) + "s");
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  // toast
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  // copy CA
  const copyBtn = document.getElementById("copyBtn");
  copyBtn.addEventListener("click", async () => {
    const txt = copyBtn.querySelector(".ca-copy-txt");
    const ca = "0x11F7C80d7Bd9BBded0271BAad7DE1E185731D97C";
    try {
      try {
        await navigator.clipboard.writeText(ca);
      } catch (e) {
        const area = document.createElement("textarea");
        area.value = ca;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        copyBtn.focus();
        if (!ok) throw new Error("Copy failed");
      }
      copyBtn.classList.add("done");
      txt.textContent = "Copied";
      showToast("Contract address copied.");
    } catch (e) {
      copyBtn.classList.remove("done");
      txt.textContent = "Copy";
      showToast("Could not copy. Select the contract address to copy it.");
    }
    setTimeout(() => { copyBtn.classList.remove("done"); txt.textContent = "Copy"; }, 1800);
  });

  // treat / boop interaction
  const dog = document.getElementById("heroDog");
  const layer = document.getElementById("treatLayer");
  const speech = document.getElementById("speech");
  const words = ["Woof!", "Good boy!", "Max!", "Holy dog!"];
  let n = 0;
  const icon = (id) => '<svg viewBox="0 0 24 24"><use href="#' + id + '"/></svg>';
  const burst = () => {
    dog.classList.remove("boop");
    void dog.offsetWidth;
    dog.classList.add("boop");
    speech.textContent = words[n++ % words.length];
    speech.classList.add("show");
    clearTimeout(speech._t);
    speech._t = setTimeout(() => speech.classList.remove("show"), 1400);
    if (reduce) return;
    const rect = layer.getBoundingClientRect();
    for (let i = 0; i < 7; i++) {
      const t = document.createElement("span");
      t.className = "treat";
      t.innerHTML = icon("i-bone");
      t.style.left = (10 + Math.random() * 80) + "%";
      t.style.top = "-4%";
      t.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      t.style.setProperty("--dy", (rect.height * (0.7 + Math.random() * 0.3)) + "px");
      t.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
      t.style.animationDelay = (Math.random() * 0.35) + "s";
      layer.appendChild(t);
      setTimeout(() => t.remove(), 2200);
    }
    for (let i = 0; i < 4; i++) {
      const h = document.createElement("span");
      h.className = "heart";
      h.innerHTML = icon("i-heart");
      h.style.left = (30 + Math.random() * 40) + "%";
      h.style.top = (30 + Math.random() * 20) + "%";
      h.style.animationDelay = (Math.random() * 0.3) + "s";
      layer.appendChild(h);
      setTimeout(() => h.remove(), 2000);
    }
  };
  document.getElementById("treatBtn").addEventListener("click", burst);
  dog.addEventListener("click", burst);

  // pointer depth parallax on hero art
  const art = document.getElementById("heroArt");
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    const layers = [...art.querySelectorAll("[data-depth]")];
    art.addEventListener("pointermove", (e) => {
      const r = art.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(el => {
        const k = parseFloat(el.dataset.depth) * 16;
        el.style.translate = (x * k).toFixed(1) + "px " + (y * k).toFixed(1) + "px";
      });
    });
    art.addEventListener("pointerleave", () => { layers.forEach(el => { el.style.translate = ""; }); });
  }

  // tilt on cards
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".shot, .news-card, .token-card").forEach(card => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }
})();
