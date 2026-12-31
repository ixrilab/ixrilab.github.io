// Only public pages on the production domain load this script.
(() => {
  if (location.origin !== 'https://ixrilab.com' || location.pathname.startsWith('/xrmemory/')) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: 'f177a0d754564095919dc1790b2159e1'});
  document.head.appendChild(beacon);
  // Count only predefined actions on public pages. Never send URLs, queries or identifiers.
  const personal = location.hostname === 'dooyoung.me';
  const publicPath = personal
    ? /^\/(?:index\.html|experience\.html|lab\/(?:research|publications)\.html)?$/
    : /^\/(?:(?:index|research|publications|join|people|brand)\.html|projects\/(?:xrmemory|xr-telepresence|xr-apprenticeship)\/(?:index\.html)?)?$/;
  if (!publicPath.test(location.pathname)) return;
  const endpoint = 'https://ixri-public-actions.dooyoung-me.workers.dev/count';
  if (!endpoint) return;
  function count(event, item) {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    fetch(endpoint, {
      method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, body: event + ':' + item
    }).catch(() => {});
  }
  const paperLinks = new Map([
    ["https://doi.org/10.1145/3411764.3445675", "space-adaptive-augmentation"],
    ["https://doi.org/10.1109/VR50410.2021.00091", "translation-gains"],
    ["https://doi.org/10.1109/ISMAR55827.2022.00055", "spatial-layout"],
    ["https://doi.org/10.1109/VR51125.2022.00057", "virtual-room"],
    ["https://doi.org/10.1007/s10055-022-00734-3", "spatial-configuration-redirected-walking"],
    ["https://doi.org/10.1109/ISMAR59233.2023.00098", "edge-centric"],
    ["https://doi.org/10.1109/TVCG.2023.3320258", "avatar-transparency"],
    ["https://doi.org/10.1080/10447318.2022.2109248", "teleportation"],
    ["https://doi.org/10.1145/3568294.3580043", "holobot"],
    ["https://doi.org/10.1109/TVCG.2022.3201934", "spatial-complexity"],
    ["https://doi.org/10.1109/ISMAR62088.2024.00142", "spatial-affordance-subspace"],
    ["https://doi.org/10.1109/VR58804.2024.00099", "object-registration"],
    ["https://doi.org/10.1109/TVCG.2025.3616758", "viewpoint-tolerant-depth"],
    ["https://ieeexplore.ieee.org/document/11192599/", "visuo-tactile-feedback"],
    ["https://doi.org/10.1109/MCG.2025.3555901", "meta-objects"],
    ["https://doi.org/10.1109/ISMAR-Adjunct68609.2025.00098", "mar-description"],
    ["https://doi.org/10.1145/3746058.3758405", "realitycrafter"],
    ["https://doi.org/10.1109/VRW66409.2025.00224", "xrmemory-workshop"],
    ["https://ieeexplore.ieee.org/document/10973024", "interaction-data"],
    ["https://www.computer.org/csdl/journal/tg/5555/01/11773335/2l7od3N2b84", "mix3r"],
    ["https://link.springer.com/chapter/10.1007/978-3-032-37356-4_1", "deworldsg"],
    ["https://www.computer.org/csdl/proceedings-article/ismar/2026/256500a155/2lh4rOJuUUM", "object-retrieval"],
    ["https://ieeexplore.ieee.org/document/11520305", "affine-transform"],
    ["https://ieeexplore.ieee.org/document/11460307/", "scenelinker"],
    ["https://ieeexplore.ieee.org/document/11468362", "task-breakpoints"],
    ["https://ieeexplore.ieee.org/document/11468371", "int3dnet"]
  ]);
  for (const entry of document.querySelectorAll('[id^="pub-"]')) {
    const title = entry.querySelector('.pub-title-text, h3 a');
    if (title) paperLinks.set(title.href, entry.id.slice(4));
  }
  function activate(e) {
    if (!e.isTrusted || (e.type === 'auxclick' && e.button !== 1)) return;
    const control = e.target.closest('.spotlight button');
    if (control) {
      const key = {'Previous research video':'previous','Next research video':'next','Play slideshow':'play'}[control.getAttribute('aria-label')];
      if (key) count('slideshow_control', key);
      return;
    }
    const a = e.target.closest('a[href]');
    if (!a) return;
    const url = new URL(a.href);
    if (url.protocol === 'mailto:') {
      const subjects = {'IXRI Lab – Student projects':'student','IXRI Lab – Research collaborations':'research','IXRI Lab – Industry partnerships':'industry'};
      return count('email_click', subjects[url.searchParams.get('subject')] || 'contact');
    }
    if (url.origin === location.origin) {
      if (url.pathname === '/Resume_Dooyoung_Kim.pdf') count('cv_click','cv');
      if (!personal && url.pathname === '/join.html') count('join_click','join');
      return;
    }
    if (url.hostname === 'scholar.google.com') return count('scholar_click','scholar');
    if (url.hostname === 'ixrilab.com') return count('site_click','ixrilab');
    if (url.hostname === 'dooyoung.me' && url.pathname === '/') return count('site_click','dooyoung');
    const paper = paperLinks.get(a.href);
    if (paper) count('paper_click',paper);
  }
  document.addEventListener('click',activate,true);
  document.addEventListener('auxclick',activate,true);
  const seen = new Set();
  document.addEventListener('play', e => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement)) return;
    v.dataset.playKind = v.dataset.autoStart === 'yes' ? 'auto' : 'manual';
    delete v.dataset.autoStart;
  }, true);
  document.addEventListener('playing', e => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement)) return;
    const clip = new URL(v.currentSrc || v.src, location.href).pathname.match(/\/(xrmemory|rover|assembly)-(home|research)\.mp4$/);
    if (!clip) return;
    const automatic = v.closest('.spotlight') || v.dataset.playKind === 'auto';
    const reel = v.hasAttribute('data-showreel') && clip[2] === 'home';
    if (reel && clip[1] !== 'xrmemory') return;
    const item = reel ? 'showreel' : clip[1];
    if (automatic) {
      if (!seen.has(item)) count('demo_auto',item);
      seen.add(item);
    } else if (!v.dataset.counted) {
      count('demo_play',item);
      v.dataset.counted = 'yes';
    }
  },true);
  for (const event of ['ended','emptied']) {
    document.addEventListener(event,e=>{
      if (e.target instanceof HTMLVideoElement) delete e.target.dataset.counted;
    },true);
  }
})();
