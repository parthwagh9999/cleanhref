// CleanHref — Context Menu Clean & Copy Worker
const STRIP_RX = /^(utm_.*|fbclid|gclid|yclid|mc_cid|mc_eid|igshid|si|ref|ref_.*|spm|ved|ei|s_cid|tag|linkCode|camp|creative|pd_rd_.*|pf_rd_.*)$/i;

function cleanLink(raw, customParams = [], stripVariantParams = false) {
  try {
    const u = new URL(raw);
    const customSet = new Set(customParams.map((p) => p.trim().toLowerCase()).filter(Boolean));
    const removed = [];

    for (const k of [...u.searchParams.keys()]) {
      const kl = k.toLowerCase();
      const isVariant = stripVariantParams && (kl === "th" || kl === "psc");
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

async function copyViaTab(tabId, text) {
  if (!tabId) return false;
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      args: [text],
      func: async (val) => {
        try {
          await navigator.clipboard.writeText(val);
          return true;
        } catch {
          const ta = document.createElement("textarea");
          ta.value = val;
          ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand("copy");
          ta.remove();
          return ok;
        }
      }
    });
    return Boolean(result);
  } catch {
    return false;
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "ch_clean",
      title: "Copy Clean Link (CleanHref)",
      contexts: ["link"]
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "ch_clean" || !info.linkUrl) return;
  const { chCustomParams = [], chStripVariants = false, chCount = 0 } = await chrome.storage.local.get([
    "chCustomParams",
    "chStripVariants",
    "chCount"
  ]);
  const res = cleanLink(info.linkUrl, chCustomParams, chStripVariants);
  const copied = await copyViaTab(tab?.id, res.url);

  if (res.removed.length > 0) {
    await chrome.storage.local.set({ chCount: chCount + res.removed.length });
  }

  await chrome.action.setBadgeText({ text: "CLEAN" });
  await chrome.action.setBadgeBackgroundColor({ color: "#059669" });
  setTimeout(() => { chrome.action.setBadgeText({ text: "" }).catch(() => {}); }, 2500);

  chrome.notifications.create(`ch_${Date.now()}`, {
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: copied ? "CleanHref: Copied Clean Link" : "CleanHref: Cleaned Link",
    message: res.removed.length
      ? `Removed ${res.removed.length} tracker(s): ${res.removed.slice(0, 4).join(", ")}`
      : "Link was already spotless!"
  });
});
