const $ = (id) => document.getElementById(id);
const STRIP_RX = /^(utm_.*|fbclid|gclid|yclid|mc_cid|mc_eid|igshid|si|ref|ref_.*|spm|ved|ei|s_cid|tag|linkCode|camp|creative|pd_rd_.*|pf_rd_.*)$/i;

let cleanUrl = "";
let pageTitle = "";
let lastRemovedCount = 0;
let customParams = [];
let stripVariants = false;
let activeTabUrl = "";
let activeTabTitle = "";

function toast(m) {
  const t = $("toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

function escapeMdTitle(str) {
  return String(str || "Link").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}

function cleanLink(raw) {
  try {
    const u = new URL(raw.trim());
    const customSet = new Set(customParams.map((p) => p.trim().toLowerCase()).filter(Boolean));
    const removed = [];

    for (const k of [...u.searchParams.keys()]) {
      const kl = k.toLowerCase();
      const isVariant = stripVariants && (kl === "th" || kl === "psc");
      if (STRIP_RX.test(k) || customSet.has(kl) || isVariant) {
        u.searchParams.delete(k);
        removed.push(k);
      }
    }

    if (/amazon\./i.test(u.hostname)) {
      const refPath = u.pathname.match(/(\/ref=[^/]*)\/?$/i);
      if (refPath) {
        u.pathname = u.pathname.slice(0, refPath.index) || "/";
        removed.push("amazon-ref");
      }
    }

    return { url: u.toString(), removed };
  } catch {
    return { url: raw, removed: [] };
  }
}

function renderUrl(raw) {
  const inputStr = (raw || "").trim();
  const res = cleanLink(inputStr);
  cleanUrl = res.url;
  lastRemovedCount = res.removed.length;
  $("cleanBox").textContent = cleanUrl || "Paste a valid http/https URL above";

  const savedChars = Math.max(0, inputStr.length - cleanUrl.length);
  const diffPill = $("diffPill");
  if (savedChars > 0) {
    diffPill.style.display = "inline-flex";
    diffPill.textContent = `−${savedChars} chars`;
  } else {
    diffPill.style.display = "none";
  }

  const rp = $("removedPills");
  rp.textContent = "";
  if (!res.removed.length) {
    const ok = document.createElement("span");
    ok.className = "pill";
    ok.textContent = "Already spotless ✓";
    rp.appendChild(ok);
  } else {
    res.removed.forEach((p) => {
      const sp = document.createElement("span");
      sp.className = "pill";
      sp.style.background = "rgba(244,63,94,0.14)";
      sp.style.color = "#E11D48";
      sp.style.textDecoration = "line-through";
      sp.textContent = p;
      rp.appendChild(sp);
    });
  }
}

async function updateStatDisplay() {
  const { chCount = 0 } = await chrome.storage.local.get("chCount");
  $("savedStat").textContent = `${chCount} stripped`;
}

async function bumpStat(n) {
  if (!n || n <= 0) return;
  const { chCount = 0 } = await chrome.storage.local.get("chCount");
  await chrome.storage.local.set({ chCount: chCount + n });
  $("savedStat").textContent = `${chCount + n} stripped`;
}

(async () => {
  chrome.action.setBadgeText({ text: "" }).catch(() => {});
  const stored = await chrome.storage.local.get(["chCustomParams", "chStripVariants"]);
  customParams = Array.isArray(stored.chCustomParams) ? stored.chCustomParams : [];
  stripVariants = Boolean(stored.chStripVariants);
  $("customParamInp").value = customParams.join(", ");
  $("stripVariantChk").checked = stripVariants;

  const { chInspectUrl = null } = await chrome.storage.session.get("chInspectUrl");
  let inspectVal = "";
  if (chInspectUrl) {
    await chrome.storage.session.remove("chInspectUrl");
    if (typeof chInspectUrl === "string") inspectVal = chInspectUrl;
    else if (chInspectUrl.url && Date.now() - (chInspectUrl.ts || 0) < 15000) inspectVal = chInspectUrl.url;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTabUrl = tab?.url || "";
  activeTabTitle = tab?.title || "";

  pageTitle = inspectVal ? inspectVal : activeTabTitle;
  const initialUrl = inspectVal || activeTabUrl;
  $("urlInp").value = initialUrl;
  renderUrl(initialUrl);
  await updateStatDisplay();
})();

$("urlInp").addEventListener("input", (e) => {
  pageTitle = e.target.value.trim() === activeTabUrl ? activeTabTitle : e.target.value.trim();
  renderUrl(e.target.value);
});

$("useTabBtn").addEventListener("click", () => {
  pageTitle = activeTabTitle;
  $("urlInp").value = activeTabUrl;
  renderUrl(activeTabUrl);
  toast("Reset to active tab URL");
});

$("stripVariantChk").addEventListener("change", async (e) => {
  stripVariants = e.target.checked;
  await chrome.storage.local.set({ chStripVariants: stripVariants });
  renderUrl($("urlInp").value);
});

$("saveCustomBtn").addEventListener("click", async () => {
  customParams = $("customParamInp").value
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  await chrome.storage.local.set({ chCustomParams: customParams });
  renderUrl($("urlInp").value);
  toast("Saved custom strip params");
});

$("batchToggleBtn").addEventListener("click", () => {
  const box = $("batchBox");
  const open = box.style.display === "none";
  box.style.display = open ? "flex" : "none";
  $("batchToggleBtn").textContent = open ? "Batch Cleaner ▴" : "Batch Cleaner ▾";
});

$("batchCleanBtn").addEventListener("click", async () => {
  const lines = $("batchInp").value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return toast("Paste one or more URLs first");
  let totalRemoved = 0;
  const cleanedLines = lines.map((line) => {
    const res = cleanLink(line);
    totalRemoved += res.removed.length;
    return res.url;
  });
  await navigator.clipboard.writeText(cleanedLines.join("\n"));
  await bumpStat(totalRemoved);
  toast(`Cleaned ${lines.length} URL(s), stripped ${totalRemoved} param(s)!`);
});

$("copyUrlBtn").addEventListener("click", async () => {
  if (!cleanUrl) return;
  await navigator.clipboard.writeText(cleanUrl);
  await bumpStat(lastRemovedCount);
  toast(lastRemovedCount > 0 ? `Copied & stripped ${lastRemovedCount} param(s)!` : "Copied spotless URL!");
});

$("copyMdBtn").addEventListener("click", async () => {
  if (!cleanUrl) return;
  await navigator.clipboard.writeText(`[${escapeMdTitle(pageTitle)}](${cleanUrl})`);
  await bumpStat(lastRemovedCount);
  toast("Copied Markdown link!");
});

$("copyAllBtn").addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const httpTabs = tabs.filter((t) => t.url?.startsWith("http"));
  let totalRemoved = 0;
  const md = httpTabs.map((t) => {
    const res = cleanLink(t.url);
    totalRemoved += res.removed.length;
    return `- [${escapeMdTitle(t.title)}](${res.url})`;
  }).join("\n");
  await navigator.clipboard.writeText(md);
  await bumpStat(totalRemoved);
  toast(`Copied ${httpTabs.length} clean tab(s)!`);
});

$("resetStatBtn").addEventListener("click", async () => {
  await chrome.storage.local.set({ chCount: 0 });
  await updateStatDisplay();
  toast("Counter reset to 0");
});
