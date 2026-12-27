// assets/js/script.js

/* =========================
   1) HERO SLIDER (autoplay)
   ========================= */
(function(){
  const root = document.querySelector('[data-slider]');
  if(!root) return;

  const slides = root.querySelector('.slides');

  // Dotok a slider testvér elemében vannak (parent-en belül)
  const dotsWrap = root.parentElement?.querySelector('.dots');
  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.dot')) : [];

  const total = slides ? slides.children.length : 0;
  if(!slides || total === 0) return;

  let i = 0;

  function go(n){
    i = (n + total) % total;
    slides.style.transform = `translateX(${-i*100}%)`;
    dots.forEach((d,idx)=>d.classList.toggle('active', idx===i));
  }

  dots.forEach((d,idx)=>d.addEventListener('click', ()=>go(idx)));

  // Autoplay
  setInterval(()=>go(i+1), 5000);
  go(0);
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
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');

if(burger && menu){
  burger.addEventListener('click', () => {
    const open = burger.classList.toggle('open');
    menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });

  // Menü zárása kattintáskor (mobil UX)
  menu.querySelectorAll('a').forEach(link=>{
    link.addEventListener('click', ()=>{
      burger.classList.remove('open');
      menu.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
    });
  });
}
