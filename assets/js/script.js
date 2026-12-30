// assets/js/script.js

/* =========================
   1) HERO SLIDER (autoplay)
   ========================= */
(function(){
  const root = document.querySelector('[data-slider]');
  if(!root) return;

  const slides = root.querySelector('.slides');
  const controls = root.parentElement?.querySelector('.dots');
  const toggle = controls?.querySelector('[data-slider-toggle]');
  const dots = controls ? Array.from(controls.querySelectorAll('.dot')) : [];
  const total = slides ? slides.children.length : 0;
  if(!slides || total === 0) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let i = 0;
  let timer = null;

  function go(n){
    i = (n + total) % total;
    slides.style.transform = `translateX(${-i*100}%)`;
    dots.forEach((d,idx)=>{
      d.classList.toggle('active', idx===i);
      d.setAttribute('aria-current', String(idx===i));
    });
  }

  function setPlaying(playing){
    if(timer !== null) clearInterval(timer);
    timer = playing && total > 1 ? setInterval(()=>go(i+1), 5000) : null;
    if(toggle) toggle.textContent = timer === null ? toggle.dataset.resumeLabel : toggle.dataset.pauseLabel;
  }

  dots.forEach((d,idx)=>{
    // Manual navigation stops rotation, including when reached by keyboard.
    d.addEventListener('focus', ()=>setPlaying(false));
    d.addEventListener('click', ()=>{
      setPlaying(false);
      go(idx);
    });
  });
  if(toggle){
    toggle.hidden = total <= 1;
    toggle.addEventListener('click', ()=>setPlaying(timer === null));
  }

  // Changing to reduced motion also stops an already running slideshow.
  function onMotionChange(e){
    if(e.matches) setPlaying(false);
  }
  if(reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
  else if(reducedMotion.addListener) reducedMotion.addListener(onMotionChange);

  go(0);
  setPlaying(!reducedMotion.matches);
})();


/* =========================
   2) GALLERY FILTERS
   ========================= */
(() => {
  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const btns = Array.from(gallery.querySelectorAll(".f-btn"));
  const items = Array.from(gallery.querySelectorAll(".g-item"));

  if (btns.length === 0 || items.length === 0) return;

  function setActive(btn){
    btns.forEach(b => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
  }

  function apply(filter){
    items.forEach(it => {
      const cat = it.getAttribute("data-cat");
      const show = (filter === "all" || cat === filter);
      it.style.display = show ? "" : "none";
    });
  }

  btns.forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.getAttribute("data-filter") || "all";
      setActive(btn);
      apply(f);
    });
  });

  apply("all");
})();


/* =========================
   3) LIGHTBOX (gallery click)
   ========================= */
(() => {
  const lb = document.getElementById("lightbox");
  if (!lb) return;

  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const lbImg = lb.querySelector(".lb-img");
  const closeBtn = lb.querySelector(".lb-close");

  let opener = null;
  let previousOverflow = "";

  function open(link) {
    if (lb.open) return;
    opener = link;
    const img = link.querySelector("img");
    lbImg.src = link.href;
    lbImg.alt = img?.alt || "";
    previousOverflow = document.body.style.overflow;
    lb.showModal();
    document.body.style.overflow = "hidden";
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!lb.open) return;
    lb.close();
    finishClose();
  }

  // Native modal dialogs keep the rest of the page inert.
  function finishClose() {
    if (lb.open || !opener) return;
    lbImg.removeAttribute("src");
    lbImg.alt = "";
    document.body.style.overflow = previousOverflow;
    if (opener?.isConnected && opener.getClientRects().length) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }
  lb.addEventListener("close", finishClose);

  gallery.querySelectorAll(".g-item").forEach(a => {
    a.addEventListener("click", (e) => {
      // Keep modified clicks and the original full-size image link working.
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0 ||
          a.style.display === "none" || typeof lb.showModal !== "function") return;
      e.preventDefault();
      open(a);
    });
  });

  closeBtn.addEventListener("click", close);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });
  lb.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  // With only one focusable control, Tab and Shift+Tab stay on Close.
  lb.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      closeBtn.focus({ preventScroll: true });
    }
  });
})();
/* =========================
   4) MOBILE NAVIGATION
   ========================= */
(() => {
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('main-menu');
  if (!burger || !menu) return;

  // Match the responsive CSS breakpoint exactly.
  const mobile = window.matchMedia('(max-width: 900px)');
  const openLabel = burger.getAttribute('aria-label');
  const closeLabel = burger.dataset.closeLabel || openLabel;

  function setOpen(open) {
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? closeLabel : openLabel);
  }

  burger.addEventListener('click', () => {
    if (mobile.matches) setOpen(!menu.classList.contains('open'));
  });

  // Close on selection, preserving the link's normal navigation.
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Escape dismisses the disclosure and returns focus to its toggle.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !mobile.matches ||
        !menu.classList.contains('open')) return;
    // Do not interfere with a modal gallery dialog's own Escape handling.
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    setOpen(false);
    burger.focus({ preventScroll: true });
  });

  // Reset the collapsed state across the mobile/desktop boundary.
  function onBreakpointChange() {
    const focusInMenu = menu.contains(document.activeElement);
    const focusOnToggle = document.activeElement === burger;
    setOpen(false);
    if (mobile.matches && focusInMenu) burger.focus({ preventScroll: true });
    if (!mobile.matches && focusOnToggle) menu.querySelector('a')?.focus({ preventScroll: true });
  }

  if (mobile.addEventListener) mobile.addEventListener('change', onBreakpointChange);
  else if (mobile.addListener) mobile.addListener(onBreakpointChange);
  setOpen(false);
})();
