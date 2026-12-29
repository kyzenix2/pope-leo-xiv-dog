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

  // scroll progress
  const bar = document.getElementById("progressBar");
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // reveals
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el, i) => { if (el.closest(".hero")) el.style.setProperty("--d", (i * 0.08) + "s"); io.observe(el); });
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

  // pointer parallax on hero art
  const art = document.getElementById("heroArt");
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    art.addEventListener("pointermove", (e) => {
      const r = art.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      dog.style.transform = "translate(" + (x * 14) + "px," + (y * 10) + "px)";
      art.querySelectorAll(".tag").forEach((t, i) => {
        const k = (i + 1) * 8;
        t.style.translate = (-x * k) + "px " + (-y * k) + "px";
      });
    });
    art.addEventListener("pointerleave", () => {
      dog.style.transform = "";
      art.querySelectorAll(".tag").forEach(t => { t.style.translate = ""; });
    });
  }
})();
