/* Sushi Tendou — site behavior */
(function () {
  "use strict";

  /* ---------- header ---------- */
  var head = document.querySelector(".site-head");
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", document.body.classList.contains("nav-open"));
    });
    document.querySelectorAll(".site-nav a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    });
  }
  window.addEventListener("scroll", function () {
    head.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- menu page ---------- */
  var menuRoot = document.getElementById("menu-root");
  if (menuRoot && typeof MENU_DATA !== "undefined") {
    var rail = document.getElementById("cat-rail");
    var frag = document.createDocumentFragment();
    var railFrag = document.createDocumentFragment();

    MENU_DATA.forEach(function (cat, ci) {
      var slug = "cat-" + ci;
      var sec = document.createElement("section");
      sec.className = "menu-cat";
      sec.id = slug;

      var jp = cat.jp || "";
      sec.innerHTML =
        '<div class="menu-cat-head reveal">' +
          '<h2>' + esc(cat.cat) + ' <span class="jp">' + esc(jp) + '</span></h2>' +
          (cat.note ? '<p class="menu-note">' + esc(cat.note) + '</p>' : '') +
        '</div>';

      var list = document.createElement("div");
      list.className = "menu-items";
      cat.items.forEach(function (it) {
        var el = document.createElement("div");
        el.className = "mi";
        el.setAttribute("data-search", (it.name + " " + (it.desc || "")).toLowerCase());
        el.innerHTML =
          '<div class="mi-row">' +
            '<span class="mi-name">' + esc(it.name) + '</span>' +
            '<span class="mi-dots"></span>' +
            '<span class="mi-price">$' + esc(it.price) + '</span>' +
          '</div>' +
          (it.desc ? '<p class="mi-desc">' + esc(it.desc) + '</p>' : '');
        list.appendChild(el);
      });
      sec.appendChild(list);
      frag.appendChild(sec);

      var link = document.createElement("a");
      link.href = "#" + slug;
      link.innerHTML = esc(cat.cat.replace("Lunch ", "Lunch ")) + ' <span class="n">' + cat.items.length + "</span>";
      railFrag.appendChild(link);
    });

    menuRoot.appendChild(frag);
    rail.appendChild(railFrag);

    /* active category highlighting */
    var links = rail.querySelectorAll("a");
    var secs = menuRoot.querySelectorAll(".menu-cat");
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (l) {
              l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id);
            });
          }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      secs.forEach(function (s) { spy.observe(s); });
    }

    /* search filter */
    var search = document.getElementById("menu-search-input");
    var count = document.getElementById("menu-count");
    var total = 0;
    MENU_DATA.forEach(function (c) { total += c.items.length; });

    function applyFilter() {
      var q = (search.value || "").trim().toLowerCase();
      var shown = 0;
      secs.forEach(function (sec, si) {
        var visible = 0;
        sec.querySelectorAll(".mi").forEach(function (mi) {
          var hit = !q || mi.getAttribute("data-search").indexOf(q) !== -1;
          mi.style.display = hit ? "" : "none";
          if (hit) visible++;
        });
        sec.style.display = visible ? "" : "none";
        links[si].style.display = visible ? "" : "none";
        shown += visible;
      });
      document.body.classList.toggle("no-results", q && shown === 0);
      count.textContent = q ? shown + " of " + total + " dishes" : total + " dishes";
    }
    if (search) {
      search.addEventListener("input", applyFilter);
      applyFilter();
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- gallery lightbox ---------- */
  var lb = document.getElementById("lightbox");
  if (lb) {
    var imgs = Array.prototype.slice.call(document.querySelectorAll(".g-item img"));
    var cur = 0;
    var lbImg = lb.querySelector("img");
    var lbCount = lb.querySelector(".lb-count");

    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      lbImg.src = imgs[cur].src;
      lbImg.alt = imgs[cur].alt || "";
      lbCount.textContent = (cur + 1) + " / " + imgs.length;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }

    imgs.forEach(function (img, i) {
      img.parentElement.addEventListener("click", function () { show(i); });
      img.parentElement.setAttribute("tabindex", "0");
      img.parentElement.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); }
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }
})();