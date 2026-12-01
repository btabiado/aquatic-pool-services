/* ============================================================
   Aquatic Pool Services — interactions
   ============================================================ */
(function () {
  "use strict";

  var BUSINESS_EMAIL = "jerrittswope@yahoo.com";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Year in footer ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Sticky header state ---- */
  var header = document.getElementById("header");
  function onScroll() {
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Mobile nav (with focus management, Escape, trap, outside-click, resize) ---- */
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  function navIsOpen() { return nav && nav.classList.contains("open"); }
  function openNav() {
    nav.classList.add("open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close menu");
    var first = nav.querySelector("a");
    if (first) first.focus();
  }
  function closeNav(returnFocus) {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    if (returnFocus && navToggle) navToggle.focus();
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      if (navIsOpen()) closeNav(true); else openNav();
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { closeNav(false); });
    });
    // Escape to close + Tab focus-trap among the drawer links
    document.addEventListener("keydown", function (e) {
      if (!navIsOpen()) return;
      if (e.key === "Escape") { closeNav(true); return; }
      if (e.key === "Tab") {
        var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
        if (!links.length) return;
        var i = links.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); links[links.length - 1].focus(); }
        else if (!e.shiftKey && i === links.length - 1) { e.preventDefault(); links[0].focus(); }
      }
    });
    // Close on outside click/tap
    document.addEventListener("click", function (e) {
      if (navIsOpen() && !nav.contains(e.target) && e.target !== navToggle && !navToggle.contains(e.target)) {
        closeNav(false);
      }
    });
    // Close (and reset) if the viewport grows past the mobile breakpoint
    if (window.matchMedia) {
      var mqDesktop = window.matchMedia("(min-width: 901px)");
      var onMq = function (ev) { if (ev.matches) closeNav(false); };
      if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onMq);
      else if (mqDesktop.addListener) mqDesktop.addListener(onMq);
    }
  }

  /* ---- Animated stat count-up (respects reduced-motion) ---- */
  function setFinal(el) { el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || ""); }
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll(".stat-num[data-count]");
  if (reduceMotion) {
    counters.forEach(setFinal);
  } else if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(setFinal);
  }

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el, i) {
      if (!reduceMotion) el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---- Lightbox gallery ---- */
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var current = 0;
  var lastFocus = null;

  function srcFor(shot) {
    return shot.getAttribute("data-full") || shot.querySelector("img").src;
  }
  function altFor(shot) {
    var img = shot.querySelector("img");
    return img ? img.alt : "";
  }
  function show(i) {
    current = (i + shots.length) % shots.length;
    lbImg.src = srcFor(shots[current]);
    lbImg.alt = altFor(shots[current]);
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }
  function closeLb() {
    lb.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  shots.forEach(function (shot, i) {
    shot.addEventListener("click", function () { openLb(i); });
  });
  if (lb) {
    lbClose.addEventListener("click", closeLb);
    lbPrev.addEventListener("click", function () { show(current - 1); });
    lbNext.addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") { closeLb(); return; }
      if (e.key === "ArrowLeft") { show(current - 1); return; }
      if (e.key === "ArrowRight") { show(current + 1); return; }
      if (e.key === "Tab") {
        var f = [lbClose, lbPrev, lbNext];
        var i = f.indexOf(document.activeElement);
        if (i === -1) { e.preventDefault(); f[0].focus(); }
        else if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ---- Quote form: prepare an email + copyable summary. No backend, no sms: handoff. ---- */
  var form = document.getElementById("quoteForm");
  var formStatus = document.getElementById("formStatus");

  function oneLine(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function quoteBody(data) {
    var lines = [
      "Hi Jerritt, I'd like a free quote for pool service.",
      "",
      "Name: " + oneLine(data.get("name")),
      "Phone: " + oneLine(data.get("phone")),
      "Email: " + oneLine(data.get("email"))
    ];
    var address = oneLine(data.get("address"));
    if (address) lines.push("Address: " + address);
    lines.push("Service: " + oneLine(data.get("service")));
    var notes = String(data.get("message") || "").replace(/\r\n/g, "\n").trim();
    if (notes) lines.push("", "Notes:", notes);
    return lines.join("\n");
  }

  function cutAt(chars, mid) {
    var text = chars.slice(0, mid).join("");
    var next = mid < chars.length ? chars[mid] : "";
    var endsWord = mid > 0 && /\S/.test(chars[mid - 1]);
    if (endsWord && next && /\S/.test(next)) text = text.replace(/\s+\S+$/, "");
    return text.replace(/\s+$/, "");
  }

  function mailtoFor(body) {
    var subject = "Pool service quote request";
    var prefix = "mailto:" + BUSINESS_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=";
    function hrefFor(text) { return prefix + encodeURIComponent(text); }
    if (hrefFor(body).length <= 1800) return { href: hrefFor(body), shortened: false };
    var tail = "\n\n[Email shortened. Copy the full request from the form.]";
    var chars = Array.from(body);
    var low = 0;
    var high = chars.length;
    var best = "";
    while (low <= high) {
      var mid = Math.floor((low + high) / 2);
      var candidate = cutAt(chars, mid);
      if (hrefFor(candidate + tail).length <= 1800) {
        best = candidate;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return { href: hrefFor(best + tail), shortened: true };
  }

  function copySummary(text, field, note) {
    function ok() { note.textContent = "Copied. Paste it into an email to " + BUSINESS_EMAIL + " or a text to (239) 357-6622."; }
    function fail() {
      note.textContent = "Select the request above and copy it, then send it to " + BUSINESS_EMAIL + ".";
      field.focus();
      field.select();
    }
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () {
        field.focus();
        field.select();
        var copied = false;
        try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
        if (copied) ok(); else fail();
      });
      return;
    }
    field.focus();
    field.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
    if (copied) ok(); else fail();
  }

  function showReady(body) {
    var mail = mailtoFor(body);
    formStatus.replaceChildren();

    var lead = document.createElement("p");
    lead.setAttribute("role", "status");
    var title = document.createElement("strong");
    title.textContent = "Your request is ready. It isn't sent until you email it.";
    lead.appendChild(title);
    lead.appendChild(document.createTextNode(
      " This page has no message inbox. Use the email button to open it in your mail app, or copy the summary and send it yourself." +
      (mail.shortened ? " The email button was shortened so it still opens — copy the summary for the full request." : "")
    ));

    var actions = document.createElement("div");
    actions.className = "form-status-actions";

    var mailLink = document.createElement("a");
    mailLink.className = "btn btn-primary";
    mailLink.href = mail.href;
    mailLink.textContent = "Email this request";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-outline";
    copyBtn.textContent = "Copy summary";

    var summaryLabel = document.createElement("label");
    summaryLabel.className = "summary-label";
    summaryLabel.htmlFor = "quoteSummary";
    summaryLabel.textContent = "Your request";

    var summary = document.createElement("textarea");
    summary.id = "quoteSummary";
    summary.className = "quote-summary";
    summary.readOnly = true;
    summary.rows = Math.min(16, Math.max(6, body.split("\n").length + 1));
    summary.value = body;

    var copyNote = document.createElement("p");
    copyNote.className = "copy-note";
    copyNote.setAttribute("aria-live", "polite");

    copyBtn.addEventListener("click", function () { copySummary(body, summary, copyNote); });

    actions.appendChild(mailLink);
    actions.appendChild(copyBtn);
    formStatus.appendChild(lead);
    formStatus.appendChild(actions);
    formStatus.appendChild(summaryLabel);
    formStatus.appendChild(summary);
    formStatus.appendChild(copyNote);

    formStatus.hidden = false;
    var maxRows = 18;
    while (summary.rows < maxRows && summary.scrollHeight > summary.clientHeight + 2) summary.rows += 1;
    // Keep the result clear of the sticky header and the mobile call/text bar.
    var header = document.getElementById("header");
    var bar = document.querySelector(".mobile-bar");
    var headerH = header ? header.getBoundingClientRect().height : 0;
    var barH = 0;
    if (bar && window.getComputedStyle(bar).display !== "none") barH = bar.getBoundingClientRect().height;
    var rect = formStatus.getBoundingClientRect();
    var topGap = headerH + 12;
    var bottomLimit = window.innerHeight - barH - 12;
    var delta = 0;
    if (rect.height > bottomLimit - topGap) delta = rect.top - topGap;
    else if (rect.top < topGap) delta = rect.top - topGap;
    else if (rect.bottom > bottomLimit) delta = rect.bottom - bottomLimit;
    if (Math.abs(delta) > 1) {
      var root = document.documentElement;
      var previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollBy(0, delta);
      root.style.scrollBehavior = previous;
    }
    if (formStatus.focus) formStatus.focus({ preventScroll: true });
  }

  if (form && formStatus) {
    form.addEventListener("invalid", function () { form.classList.add("was-validated"); }, true);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        form.reportValidity();
        return;
      }
      showReady(quoteBody(new FormData(form)));
    });
  }

  /* ---- Hide the floating Text-Now button over the contact section / footer ---- */
  var fab = document.querySelector(".fab-text");
  if (fab && "IntersectionObserver" in window) {
    var hideZones = [document.querySelector("#contact"), document.querySelector(".site-footer")].filter(Boolean);
    var visible = {};
    var fabIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id || "footer"] = e.isIntersecting; });
      var anyVisible = Object.keys(visible).some(function (k) { return visible[k]; });
      fab.classList.toggle("fab-hidden", anyVisible);
    }, { rootMargin: "0px 0px -30px 0px" });
    hideZones.forEach(function (z) { fabIo.observe(z); });
  }
})();
