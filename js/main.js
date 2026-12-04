/* SGO site behaviour: mobile menu, cart counter, Quick View, contact form,
   and the Summit Guide AI chatbot concept.
   No server is needed. The cart, form and chatbot are front-end demos only. */
(function () {
  "use strict";

  /* ---------- Product catalog ---------- */
  var PRODUCTS = {
    "trailpro-backpack": {
      line: "TrailPro Backpacks", name: "TrailPro 65L Backpack", price: 219, img: "images/trailpro-backpack.jpg",
      desc: "Internal-frame pack with an adjustable torso, ventilated back panel, hip-belt pockets and a built-in rain cover. Built for 2 to 5 day trips.",
      optLabel: "Torso size", opts: ["S/M (15–18 in)", "M/L (18–21 in)"],
      why: "a 65-liter pack with room for a 2 to 5 day trip"
    },
    "alpinelite-tent": {
      line: "AlpineLite Tents", name: "AlpineLite 4-Person Dome Tent", price: 199, img: "images/alpinelite-tent.jpg",
      desc: "Freestanding 3-season dome tent with color-coded poles, a full-coverage rainfly, two doors and mesh storage pockets. Sleeps four, or two with a queen air bed.",
      optLabel: "Color", opts: ["Olive Green", "Slate Gray"],
      why: "a 3-season dome tent that sleeps four and sets up in about 5 minutes"
    },
    "summitsleep-system": {
      line: "SummitSleep Systems", name: "SummitSleep Queen Sleep System", price: 249, img: "images/summitsleep-system.jpg",
      desc: "A queen air bed with a rechargeable pump, a synthetic sleeping bag and two packable pillows, all in one carry bag.",
      optLabel: "Sleeping bag rating", opts: ["35°F (summer)", "20°F (3-season)"],
      why: "a queen air bed, sleeping bag and pillows. Choose the 20°F bag for cold nights"
    },
    "trekcore-kit": {
      line: "TrekCore Accessories", name: "TrekCore Camp Essentials Kit", price: 99, img: "images/trekcore-kit.jpg",
      desc: "A stainless-steel camp mug, a folding knife with a clip, a rechargeable pocket flashlight and a folding stove windscreen.",
      optLabel: "Knife edge", opts: ["Plain edge", "Partly serrated"],
      why: "a mug, folding knife, flashlight and stove windscreen in one kit"
    }
  };
  var money = function (n) { return "$" + n.toFixed(2); };

  /* Fictional store list used by the Summit Guide demo */
  var STORES = [
    { id: "akron", name: "SGO Akron", addr: "Akron, OH", match: /akron|kent|cuyahoga|stow|hudson|ohio|\boh\b|cleveland|canton|^44\d{3}$/i,
      stock: { "trailpro-backpack": 12, "alpinelite-tent": 4, "summitsleep-system": 7, "trekcore-kit": 20 } },
    { id: "columbus", name: "SGO Columbus", addr: "Columbus, OH", match: /columbus|dayton|cincinnati|^43\d{3}$|^45\d{3}$/i,
      stock: { "trailpro-backpack": 8, "alpinelite-tent": 0, "summitsleep-system": 5, "trekcore-kit": 14 } },
    { id: "pittsburgh", name: "SGO Pittsburgh", addr: "Pittsburgh, PA", match: /pittsburgh|pennsylvania|\bpa\b|^15\d{3}$|^16\d{3}$/i,
      stock: { "trailpro-backpack": 6, "alpinelite-tent": 3, "summitsleep-system": 0, "trekcore-kit": 11 } },
    { id: "denver", name: "SGO Denver", addr: "Denver, CO", match: /denver|boulder|colorado|\bco\b|^80\d{3}$|^81\d{3}$/i,
      stock: { "trailpro-backpack": 15, "alpinelite-tent": 9, "summitsleep-system": 6, "trekcore-kit": 18 } }
  ];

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
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function addToCart(btn, select, key) {
    var p = PRODUCTS[key];
    if (select && !select.value) {
      select.classList.add("error"); select.focus();
      toast("Please choose a " + p.optLabel.toLowerCase());
      return;
    }
    if (select) select.classList.remove("error");
    setCount(getCount() + 1);
    var label = btn.textContent;
    btn.classList.add("added"); btn.textContent = "Added!";
    setTimeout(function () { btn.classList.remove("added"); btn.textContent = label; }, 1400);
    toast(p.name + (select ? " (" + select.value + ")" : "") + " added to cart");
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add-to-cart]");
    if (!btn) return;
    var card = btn.closest("[data-product]");
    addToCart(btn, card.querySelector("select"), card.getAttribute("data-product"));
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
        mLine = modal.querySelector("[data-qv-line]"), mLabel = modal.querySelector("[data-qv-label]"),
        mSelect = modal.querySelector("select"), mAdd = modal.querySelector("[data-modal-add]");

    function openModal(key) {
      var p = PRODUCTS[key];
      mImg.src = p.img; mImg.alt = p.name;
      mLine.textContent = p.line; mTitle.textContent = p.name; mPrice.textContent = money(p.price); mDesc.textContent = p.desc;
      mLabel.textContent = p.optLabel + ":";
      mSelect.innerHTML = '<option value="">Select an option</option>' + p.opts.map(function (s) { return '<option value="' + s + '">' + s + "</option>"; }).join("");
      mSelect.classList.remove("error");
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
    mAdd.addEventListener("click", function () { addToCart(mAdd, mSelect, mAdd.getAttribute("data-key")); });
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
      var done = document.querySelector(".form-success");
      if (form.querySelector("#optin").checked) done.textContent += " You're signed up for product updates.";
      done.classList.add("show");
    });
  }

  /* =========================================================
     Summit Guide: AI chatbot CONCEPT (scripted, no real AI)
     ========================================================= */
  var launcher = document.querySelector(".guide-launcher");
  var guide = document.getElementById("summit-guide");
  if (!launcher || !guide) return;

  var log = guide.querySelector(".guide__log");
  var chips = guide.querySelector(".guide__chips");
  var gForm = guide.querySelector(".guide__form");
  var gInput = guide.querySelector("#guide-input");
  var started = false;
  var lastProducts = [];
  var awaitingLocation = false;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function scroll() { log.scrollTop = log.scrollHeight; }

  function userSay(text) { var m = el("div", "msg msg--user"); m.appendChild(el("p", null, text)); log.appendChild(m); scroll(); }

  function botSay(parts, delay) {
    var typing = el("div", "msg msg--bot msg--typing"); typing.innerHTML = "<span></span><span></span><span></span>";
    log.appendChild(typing); scroll();
    setTimeout(function () {
      typing.remove();
      var m = el("div", "msg msg--bot");
      parts.forEach(function (p) { m.appendChild(typeof p === "string" ? el("p", null, p) : p); });
      log.appendChild(m); scroll();
    }, delay == null ? 550 : delay);
  }

  function setChips(list) {
    chips.innerHTML = "";
    list.forEach(function (label) {
      var b = el("button", "chip", label); b.type = "button";
      b.addEventListener("click", function () { handle(label); });
      chips.appendChild(b);
    });
  }

  function productCard(key) {
    var p = PRODUCTS[key];
    var c = el("div", "bot-product");
    var img = el("img"); img.src = p.img; img.alt = "";
    var body = el("div");
    body.appendChild(el("strong", null, p.name));
    body.appendChild(el("span", "bot-product__price", money(p.price)));
    var a = el("a", null, "View in Shop"); a.href = "shop.html";
    body.appendChild(a);
    c.appendChild(img); c.appendChild(body);
    return c;
  }

  function recommend(keys, intro) {
    lastProducts = keys;
    var parts = [intro];
    keys.forEach(function (k) { parts.push(productCard(k)); });
    if (keys.length === 1) parts.push("It's " + PRODUCTS[keys[0]].why + ".");
    if (keys.length > 1) {
      var total = keys.reduce(function (s, k) { return s + PRODUCTS[k].price; }, 0);
      parts.push("Together that comes to " + money(total) + ".");
    }
    parts.push("Want me to check which SGO store near you has it in stock?");
    botSay(parts);
    setChips(["Find a store near me", "Plan a weekend trip", "Something under $150"]);
  }

  function storeReport(stores) {
    var keys = lastProducts.length ? lastProducts : Object.keys(PRODUCTS);
    var parts = [stores.length === 1 ? "Here's what " + stores[0].name + " has right now:" : "I couldn't match that to a store, so here are all four SGO stores:"];
    stores.forEach(function (s) {
      var box = el("div", "bot-store");
      box.appendChild(el("strong", null, s.name + " · " + s.addr));
      var ul = el("ul");
      keys.forEach(function (k) {
        var n = s.stock[k];
        var li = el("li", n > 0 ? "in" : "out", PRODUCTS[k].name + ": " + (n > 0 ? n + " in stock" : "out of stock, order online"));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      parts.push(box);
    });
    parts.push("You can also order any product online and have it shipped to you.");
    botSay(parts);
    setChips(["Find a tent", "Gear for a cold night", "Plan a weekend trip"]);
  }

  function handle(raw) {
    var text = raw.trim();
    if (!text) return;
    userSay(text);
    var t = text.toLowerCase();
    chips.innerHTML = "";

    // Location step
    var looksLikeProduct = /tent|sleep|bed|backpack|pack|hike|knife|flashlight|mug|trip|under \$?\d/.test(t);
    if (/^\d{5}$/.test(t) || (awaitingLocation && !looksLikeProduct)) {
      awaitingLocation = false;
      if (/use my location/.test(t)) {
        botSay(["In the full version, Summit Guide would ask your browser for permission before using your location, and it wouldn't save it.",
                "For this demo, type a city or a 5-digit ZIP code."]);
        awaitingLocation = true;
        return;
      }
      var hit = STORES.filter(function (s) { return s.match.test(t) || s.match.test(t.replace(/[^a-z0-9 ]/g, "").trim()); });
      storeReport(hit.length ? [hit[0]] : STORES);
      return;
    }
    if (/store|near|location|where|in person|pick ?up|close to/.test(t)) {
      awaitingLocation = true;
      botSay(["Sure. What city or ZIP code are you in?"]);
      setChips(["Use my location", "Kent, OH", "44240", "Denver, CO"]);
      return;
    }

    awaitingLocation = false;

    // Budget
    var budget = t.match(/under \$?(\d+)|less than \$?(\d+)|\$(\d+) budget|budget (?:of )?\$?(\d+)/);
    if (budget) {
      var max = parseInt(budget[1] || budget[2] || budget[3] || budget[4], 10);
      var fits = Object.keys(PRODUCTS).filter(function (k) { return PRODUCTS[k].price <= max; });
      if (fits.length) { recommend(fits, "These fit a budget of " + money(max) + ":"); }
      else { botSay(["Nothing comes in under " + money(max) + ". Our lowest price is the TrekCore kit at $99.00."]); setChips(["Something under $150", "Plan a weekend trip"]); }
      return;
    }

    // Whole trip
    if (/weekend|trip|everything|pack(ing)? list|beginner|first time|start(ing)? out|all of it/.test(t)) {
      recommend(["trailpro-backpack", "alpinelite-tent", "summitsleep-system", "trekcore-kit"],
        "For a weekend camping trip, here's a packing list with one item from each SGO line:");
      return;
    }

    // Product intents
    var picks = [];
    if (/tent|shelter|rain|camp site|campsite|sleeps? \d|family|people/.test(t)) picks.push("alpinelite-tent");
    if (/sleep|bed|mattress|sleeping bag|pillow|cold|warm|night|comfort/.test(t)) picks.push("summitsleep-system");
    if (/backpack|pack\b|hike|hiking|trail|trek|carry|day ?pack/.test(t)) picks.push("trailpro-backpack");
    if (/knife|flash ?light|light|mug|cup|cook|stove|coffee|tool|accessor|essentials/.test(t)) picks.push("trekcore-kit");

    if (picks.length) {
      recommend(picks, picks.length === 1 ? "I'd go with this:" : "These would work well together:");
      return;
    }
    if (/hi|hello|hey|help/.test(t)) { greet(true); return; }

    botSay(["I'm not sure about that one yet. I can help you pick a backpack, tent, sleep system or camp accessories, or find a store that has them."]);
    setChips(["Find a tent", "Gear for a cold night", "Find a store near me"]);
  }

  function greet(again) {
    botSay([again ? "Happy to help." : "Hi! I'm Summit Guide, SGO's shopping assistant.",
            "Tell me about your trip, like where you're going, how many people and what the weather will be. I'll suggest gear and find a store near you that has it."], again ? 450 : 300);
    setChips(["Find a tent", "Gear for a cold night", "Plan a weekend trip", "Find a store near me"]);
  }

  function openGuide() {
    guide.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    launcher.classList.add("is-open");
    if (!started) { started = true; greet(false); }
    setTimeout(function () { gInput.focus(); }, 50);
  }
  function closeGuide() {
    guide.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.classList.remove("is-open");
    launcher.focus();
  }
  launcher.addEventListener("click", function () { guide.hidden ? openGuide() : closeGuide(); });
  guide.querySelector(".guide__close").addEventListener("click", closeGuide);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !guide.hidden && !(modal && modal.classList.contains("open"))) closeGuide(); });
  document.querySelectorAll("[data-open-guide]").forEach(function (b) { b.addEventListener("click", openGuide); });
  gForm.addEventListener("submit", function (e) { e.preventDefault(); var v = gInput.value; gInput.value = ""; handle(v); });
})();
