// Hides common ad boxes, unless blocking is off or this site is allowed.
chrome.storage.local.get({ on: true, allowed: [] }, ({ on, allowed }) => {
  if (!on || allowed.includes(location.hostname)) return;
  const style = document.createElement("style");
  style.textContent = `
    ins.adsbygoogle, [id^="google_ads_"], [id^="div-gpt-ad"],
    iframe[src*="doubleclick.net"], .ad-banner, .ad-container,
    .advertisement { display: none !important; }`;
  document.documentElement.appendChild(style);
});
