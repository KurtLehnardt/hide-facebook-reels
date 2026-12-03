// content.js
// Hides Reels sections and the sidebar Reels link on Facebook.
// Uses FBCore from core.js (loaded first, see manifest.json).
(function () {
  // Lowercase section titles to hide. Add translations here if your Facebook isn't in English.
  const TARGET_TITLES = new Set([
    'reels',
    'reels and short videos',
  ]);

  const sections = FBCore.tracker(20);
  const checkedHref = new WeakMap(); // link -> href already found not to be the Reels hub

  // Sidebar / nav "Reels" link. Matches on the link's URL (not class names or text),
  // so it keeps working if Facebook changes its generated classes or your language.
  function isReelsHubLink(a) {
    try {
      const url = new URL(a.getAttribute('href'), location.origin);
      return /(^|\.)facebook\.com$/.test(url.hostname) &&
             url.pathname.replace(/\/+$/, '') === '/reel';
    } catch (e) {
      return false;
    }
  }

  function hideSidebarReels() {
    document.querySelectorAll('a[href*="/reel"]').forEach(a => {
      const href = a.getAttribute('href');
      if (checkedHref.get(a) === href) return;
      checkedHref.set(a, href);
      if (!isReelsHubLink(a) || a.closest('[role="main"]')) return;
      // Hide the whole menu row so no gap is left, but only if the row is just this link.
      const li = a.closest('li');
      const target = li && li.querySelectorAll('a').length <= 2 ? li : a;
      target.style.setProperty('display', 'none', 'important');
    });
  }

  // Reels sections in the feed: found by their heading or by the carousel's aria-label,
  // then the whole feed unit is hidden.
  function hideFeedSections() {
    const candidates = [...document.querySelectorAll('[role="main"] h2, [role="main"] h3, [role="main"] [role="heading"]')]
      .filter(h => TARGET_TITLES.has(FBCore.normText(h)));
    candidates.push(...document.querySelectorAll('[role="grid"][aria-label="Reels"]'));
    for (const el of candidates) {
      if (sections.isDone(el)) continue;
      const r = FBCore.findFeedUnit(el);
      if (!r.done) { sections.fail(el); continue; }
      if (r.node) FBCore.hide(r.node);
      sections.markDone(el);
    }
  }

  FBCore.watch(() => {
    hideSidebarReels();
    hideFeedSections();
  });
})();
