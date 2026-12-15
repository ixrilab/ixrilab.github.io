// Only public pages on the production domain load this script.
(() => {
  if (location.origin !== 'https://ixrilab.com' || location.pathname.startsWith('/xrmemory/')) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: 'f177a0d754564095919dc1790b2159e1'});
  document.head.appendChild(beacon);
})();
