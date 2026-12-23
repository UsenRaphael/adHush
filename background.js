// Keeps one running total of blocked requests until Chrome is closed.
const dnr = chrome.declarativeNetRequest;

function showCount(total) {
  chrome.action.setBadgeText({ text: total ? String(total) : "" });
}

// Turn off Chrome's per-page counter, which resets on every refresh.
dnr.setExtensionActionOptions({ displayActionCountAsBadgeText: false });

// storage.session survives page refreshes and is cleared when Chrome closes.
let queue = chrome.storage.session.get({ total: 0 }).then(({ total }) => {
  showCount(total);
  return total;
});

// This event only works for extensions added with "Load unpacked".
dnr.onRuleMatchedDebug.addListener(({ rule }) => {
  if (rule.rulesetId !== "ads") return; // count blocks, not "allow" rules
  // Update one at a time so quick blocks are not lost.
  queue = queue.then(async total => {
    total += 1;
    await chrome.storage.session.set({ total });
    showCount(total);
    return total;
  });
});
