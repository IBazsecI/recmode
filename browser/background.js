/* recmode guard — background: follows recmode's state through a tiny native host and
   switches the page guard on/off in every tab. */
let active = false;          // what the pages currently show
let nativeOn = false;        // what recmode reports
let nativeWords = [];        // words from ~/.config/recmode/words.txt (shared with the screen mask)
let registered = null;       // dynamic content script (runs at document_start on new pages)
let port = null;

async function settings() {
  const c = await browser.storage.local.get(RECMODE_DEFAULTS);
  c.words = [...new Set([...(c.words || []), ...nativeWords])];
  return c;
}

function cfgCode(cfg) { return `window.__recmodeCfg = ${JSON.stringify(cfg)};`; }

async function apply() {
  const cfg = await settings();
  const want = nativeOn || cfg.alwaysOn;
  if (registered) { try { await registered.unregister(); } catch (e) {} registered = null; }
  if (want) {
    registered = await browser.contentScripts.register({
      matches: ["<all_urls>"], allFrames: true, runAt: "document_start",
      js: [{ code: cfgCode(cfg) }, { file: "content.js" }], css: [{ file: "content.css" }]
    });
  }
  const tabs = await browser.tabs.query({});
  for (const t of tabs) {
    if (want) {
      browser.tabs.insertCSS(t.id, { file: "content.css", allFrames: true, runAt: "document_start" }).catch(() => {});
      browser.tabs.executeScript(t.id, { code: cfgCode(cfg), allFrames: true, runAt: "document_start" })
        .then(() => browser.tabs.executeScript(t.id, { file: "content.js", allFrames: true, runAt: "document_start" }))
        .catch(() => {});
    } else if (active) {
      browser.tabs.executeScript(t.id, { code: "window.__recmodeOff && window.__recmodeOff();", allFrames: true }).catch(() => {});
    }
  }
  active = want;
  browser.browserAction.setBadgeText({ text: want ? "REC" : "" });
  browser.browserAction.setBadgeBackgroundColor({ color: "#b3412e" });
  browser.browserAction.setTitle({ title: `recmode guard: ${want ? "on" : "off"}${port ? "" : " (recmode not connected)"}` });
}

function connect() {
  try {
    port = browser.runtime.connectNative("recmode");
  } catch (e) { port = null; setTimeout(connect, 5000); return; }
  port.onMessage.addListener((m) => {
    let change = false;
    if (Array.isArray(m.words) && JSON.stringify(m.words) !== JSON.stringify(nativeWords)) { nativeWords = m.words; change = true; }
    if (typeof m.active === "boolean" && m.active !== nativeOn) { nativeOn = m.active; change = true; }
    if (change) apply();
  });
  port.onDisconnect.addListener(() => {
    // Keep the current state (never unmask because the helper died), retry later.
    port = null; apply(); setTimeout(connect, 5000);
  });
  port.postMessage({ hello: 1 });
}

browser.storage.onChanged.addListener(() => apply());
browser.browserAction.onClicked.addListener(() => browser.runtime.openOptionsPage());
connect();
apply();
