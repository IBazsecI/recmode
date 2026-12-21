/* recmode guard — page side. Masks sensitive text before it is painted and hides whole pages
   for banks and payments. Everything happens locally in the page; nothing is sent anywhere. */
(() => {
  const CFG = window.__recmodeCfg || {};
  if (window.__recmodeOn) { window.__recmodeOn(CFG); return; }   // already loaded: just (re)apply

  const root = document.documentElement;
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION", "TEMPLATE", "TITLE"]);
  let re = null, observer = null, cfg = CFG, origTitle = null, titleObserver = null;

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const EMAIL = "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}";
  const CARD = "\\b(?:\\d[ -]?){12,18}\\d\\b";
  const IBAN = "\\b[A-Z]{2}\\d{2}(?: ?[A-Z0-9]){11,30}\\b";
  const PHONE = "\\+\\d{1,3}[\\s.-]?\\(?\\d{1,4}\\)?(?:[\\s.-]?\\d{2,4}){2,4}";

  function luhn(digits) {
    let sum = 0, alt = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = +digits[i];
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return sum % 10 === 0;
  }

  function build(c) {
    const parts = [];
    for (const w of (c.words || [])) if (w && w.trim().length >= 2) parts.push(esc(w.trim()));
    if (c.maskEmails) parts.push(EMAIL);
    if (c.maskIban) parts.push(IBAN);
    if (c.maskCards) parts.push(CARD);
    if (c.maskPhones) parts.push(PHONE);
    re = parts.length ? new RegExp(parts.join("|"), "gi") : null;
  }

  // Digit runs that only look like card numbers must pass the Luhn check (so order numbers stay visible),
  // unless you listed that exact number in your words.
  function real(m) {
    const d = m.replace(/[ -]/g, "");
    if (/^[\d -]+$/.test(m) && d.length >= 13 && d.length <= 19) {
      if (cfg.maskCards && luhn(d)) return true;
      return (cfg.words || []).some((w) => w && w.replace(/[ -]/g, "") === d);
    }
    return true;
  }

  function maskText(node) {
    const text = node.nodeValue;
    if (!re || !text || text.length < 2) return;
    re.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      if (!real(m[0])) continue;
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const s = document.createElement("span");
      s.className = "recmode-mask"; s.textContent = m[0];
      frag.appendChild(s);
      last = m.index + m[0].length;
    }
    if (!frag) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }

  function okParent(el) {
    for (let p = el; p && p !== root; p = p.parentElement) {
      if (SKIP.has(p.tagName) || p.classList.contains("recmode-mask")) return false;
      if (p.isContentEditable) return false;   // never touch what you are typing
    }
    return true;
  }

  function scan(start) {
    if (!re || !start) return;
    if (start.nodeType === 3) { if (start.parentElement && okParent(start.parentElement)) maskText(start); return; }
    if (start.nodeType !== 1 && start.nodeType !== 9 && start.nodeType !== 11) return;
    if (start.nodeType === 1 && !okParent(start)) return;
    const w = document.createTreeWalker(start, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && !SKIP.has(n.parentElement.tagName) &&
        !n.parentElement.classList.contains("recmode-mask") && !n.parentElement.isContentEditable)
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    for (const n of list) maskText(n);
    if (start.querySelectorAll) for (const i of start.querySelectorAll("input")) checkInput(i);
  }

  function checkInput(i) {
    if (!re) return;
    re.lastIndex = 0;
    i.classList.toggle("recmode-mask-input", !!(i.value && re.test(i.value)));
  }

  function maskTitle() {
    if (!re) return;
    re.lastIndex = 0;
    if (document.title && document.title !== "•••" && re.test(document.title)) {
      origTitle = document.title; document.title = "•••";
    }
  }

  function blocked() {
    const h = location.hostname.toLowerCase(), u = location.href.toLowerCase();
    if ((cfg.blockSites || []).some((d) => d && (h === d || h.endsWith("." + d)))) return true;
    if ((cfg.blockKeywords || []).some((k) => k && u.includes(k.toLowerCase()))) return true;
    return false;
  }
  function paymentForm() {
    return cfg.blockPaymentForms && !!document.querySelector(
      'input[autocomplete^="cc-"], input[autocomplete*=" cc-"], input[name*="cardnumber" i], input[name*="card_number" i], input[id*="cardnumber" i]');
  }

  function on(c) {
    cfg = c || cfg; build(cfg);
    root.style.setProperty("--recmode-text", JSON.stringify(cfg.blockText || "🔒 Hidden by recmode"));
    root.classList.add("recmode-on");
    root.classList.toggle("recmode-block", blocked());
    const start = () => {
      scan(document.body || root); maskTitle();
      if (paymentForm()) root.classList.add("recmode-block");
    };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start, { once: true });
    if (!observer) {
      observer = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === "characterData") { scan(m.target); continue; }
          for (const n of m.addedNodes) scan(n);
          if (m.type === "attributes" && m.target.tagName === "INPUT") checkInput(m.target);
        }
        if (!root.classList.contains("recmode-block") && paymentForm()) root.classList.add("recmode-block");
      });
      observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["value"] });
      document.addEventListener("input", (e) => { if (e.target.tagName === "INPUT") checkInput(e.target); }, true);
      const t = document.querySelector("title");
      titleObserver = new MutationObserver(maskTitle);
      if (t) titleObserver.observe(t, { childList: true, characterData: true, subtree: true });
    }
  }

  function off() {
    root.classList.remove("recmode-on", "recmode-block");
    if (observer) { observer.disconnect(); observer = null; }
    if (titleObserver) { titleObserver.disconnect(); titleObserver = null; }
    if (origTitle !== null && document.title === "•••") document.title = origTitle;
    origTitle = null; re = null;
  }

  window.__recmodeOn = on;
  window.__recmodeOff = off;
  on(CFG);
})();
