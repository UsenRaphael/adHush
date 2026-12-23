const onBox = document.getElementById("on");
const allowBox = document.getElementById("allow");
const dnr = chrome.declarativeNetRequest;

async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url);
  const isWebPage = url.protocol.startsWith("http");
  const { on, allowed } = await chrome.storage.local.get({ on: true, allowed: [] });

  onBox.checked = on;
  allowBox.checked = allowed.includes(url.hostname);
  allowBox.disabled = !isWebPage;
  if (isWebPage) document.getElementById("site").textContent = url.hostname;

  onBox.addEventListener("change", async () => {
    await chrome.storage.local.set({ on: onBox.checked });
    await dnr.updateEnabledRulesets(
      onBox.checked ? { enableRulesetIds: ["ads"] } : { disableRulesetIds: ["ads"] });
  });

  allowBox.addEventListener("change", async () => {
    const list = new Set((await chrome.storage.local.get({ allowed: [] })).allowed);
    allowBox.checked ? list.add(url.hostname) : list.delete(url.hostname);
    const sites = [...list];
    await chrome.storage.local.set({ allowed: sites });

    // One high-priority rule lets every request through on allowed sites.
    await dnr.updateDynamicRules({
      removeRuleIds: [1],
      addRules: sites.length ? [{
        id: 1,
        priority: 2,
        action: { type: "allowAllRequests" },
        condition: { requestDomains: sites, resourceTypes: ["main_frame"] }
      }] : []
    });
  });
}

main();

chrome.storage.session.get({ total: 0 }).then(({ total }) => {
  document.getElementById("total").textContent = total;
});
