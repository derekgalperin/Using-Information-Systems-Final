/* SGO site behaviour: mobile menu, cart counter, Quick View, contact form.
   No server is needed. The cart and form are front-end demos only. */
(function () {
  "use strict";

  var PRODUCTS = {
    "terra-chunk": {
      name: "Terra chunk", price: "$129.00", img: "images/terra-chunk.jpg",
      desc: "Handcrafted and made to last, this pair of shoes features a slip-on design and chunky sole. Made from vegan leather."
    },
    "naranja-heel": {
      name: "Naranja heel", price: "$165.00", img: "images/naranja-heel.jpg",
      desc: "Handcrafted and made to last, this pair of shoes features a versatile design and supportive heel. Made from vegan leather."
    },
    "chiquita-heel": {
      name: "Chiquita heel", price: "$120.00", img: "images/chiquita-heel.jpg",
      desc: "Handcrafted and made to last, this pair of shoes features a sole, straps, and a supportive heel. Made from vegan leather."
    }
  };
  var SIZES = ["6", "7", "8", "9", "10", "11"];

  /* ---------- Cart counter (kept for this browser tab only) ---------- */
  function getCount() {
    try { return parseInt(sessionStorage.getItem("sgoCart") || "0", 10) || 0; } catch (e) { return window.__sgoCart || 0; }
  }
  function setCount(n) {
    try { sessionStorage.setItem("sgoCart", String(n)); } catch (e) { window.__sgoCart = n; }
    document.querySelectorAll("[data-cart-count]").forEach(function (el) { el.textContent = n; });
  }
  setCount(getCount());

  var toastEl = document.createElement("div");
  toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  function addToCart(btn, select, name) {
    if (select && !select.value) {
      select.classList.add("error"); select.focus();
      toast("Please select a size");
      return;
    }
    if (select) select.classList.remove("error");
    setCount(getCount() + 1);
    var label = btn.textContent;
    btn.classList.add("added"); btn.textContent = "Added!";
    setTimeout(function () { btn.classList.remove("added"); btn.textContent = label; }, 1400);
    toast(name + (select ? " (size " + select.value + ")" : "") + " added to cart");
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add-to-cart]");
    if (!btn) return;
    var card = btn.closest("[data-product]");
    var key = card ? card.getAttribute("data-product") : btn.getAttribute("data-add-to-cart");
    addToCart(btn, card ? card.querySelector("select") : null, PRODUCTS[key].name);
  });
  document.addEventListener("change", function (e) {
    if (e.target.matches("select")) e.target.classList.remove("error");
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.querySelector(".header-right");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
  }

  /* ---------- Quick View (Products page) ---------- */
  var modal = document.getElementById("quick-view");
  if (modal) {
    var lastFocus = null;
    var mImg = modal.querySelector("img"), mTitle = modal.querySelector(".modal__title"),
        mPrice = modal.querySelector(".modal__price"), mDesc = modal.querySelector(".modal__desc"),
        mSelect = modal.querySelector("select"), mAdd = modal.querySelector("[data-modal-add]");

    function openModal(key) {
      var p = PRODUCTS[key];
      mImg.src = p.img; mImg.alt = p.name;
      mTitle.textContent = p.name; mPrice.textContent = p.price; mDesc.textContent = p.desc;
      mSelect.innerHTML = '<option value="">Select Size</option>' + SIZES.map(function (s) { return '<option value="' + s + '">' + s + "</option>"; }).join("");
      mAdd.setAttribute("data-key", key);
      lastFocus = document.activeElement;
      modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      modal.querySelector(".modal__close").focus();
    }
    function closeModal() {
      modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll("[data-quick-view]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.stopPropagation(); openModal(b.getAttribute("data-quick-view")); });
    });
    // Clicking anywhere on a card also opens Quick View ("click provides more info & allows purchasing")
    document.querySelectorAll(".product-card--hover").forEach(function (card) {
      card.addEventListener("click", function () { openModal(card.getAttribute("data-key")); });
    });
    modal.querySelectorAll("[data-close]").forEach(function (el) { el.addEventListener("click", closeModal); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });
    mAdd.addEventListener("click", function () {
      addToCart(mAdd, mSelect, PRODUCTS[mAdd.getAttribute("data-key")].name);
    });
  }

  /* ---------- Contact form (front-end validation only) ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (f) {
        var bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
        f.classList.toggle("error", bad);
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { toast("Please fill in the required fields"); return; }
      form.hidden = true;
      document.querySelector(".form-success").classList.add("show");
    });
  }
})();
