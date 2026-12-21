const lines = (id) => document.getElementById(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
const BOOLS = ["maskEmails", "maskCards", "maskIban", "maskPhones", "blockPaymentForms", "alwaysOn"];

async function load() {
  const c = await browser.storage.local.get(RECMODE_DEFAULTS);
  document.getElementById("words").value = c.words.join("\n");
  document.getElementById("blockSites").value = c.blockSites.join("\n");
  document.getElementById("blockKeywords").value = c.blockKeywords.join("\n");
  document.getElementById("blockText").value = c.blockText;
  for (const b of BOOLS) document.getElementById(b).checked = !!c[b];
}

document.getElementById("save").addEventListener("click", async () => {
  const c = { words: lines("words"), blockSites: lines("blockSites").map((s) => s.toLowerCase()),
              blockKeywords: lines("blockKeywords"), blockText: document.getElementById("blockText").value || RECMODE_DEFAULTS.blockText };
  for (const b of BOOLS) c[b] = document.getElementById(b).checked;
  await browser.storage.local.set(c);
  const s = document.getElementById("saved"); s.textContent = "Saved."; setTimeout(() => (s.textContent = ""), 2000);
});

browser.browserAction.getTitle({}).then((t) => (document.getElementById("status").textContent = "Now: " + t.replace("recmode guard: ", "")));
load();
