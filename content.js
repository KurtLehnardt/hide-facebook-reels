// content.js
// Hides Reels sections and the sidebar Reels link on Facebook.
(function () {
  // Lowercase titles to hide. Add translations here if your Facebook isn't in English.
  const TARGET_TITLES = new Set([
    'reels',
    'reels and short videos',
  ]);

  // Climb from a heading to the nearest ancestor with an inline border-radius (the card).
  function findCard(el) {
    let node = el.parentElement;
    let depth = 0;
    while (node && node !== document.body && depth < 25) {
      const style = node.getAttribute('style') || '';
      if (/border-radius/i.test(style)) {
        // Hide the wrapper too if the card is its only child (avoids leftover spacing)
        const wrapper = node.parentElement;
        if (wrapper && wrapper !== document.body && wrapper.children.length === 1) {
          return wrapper;
        }
        return node;
      }
      node = node.parentElement;
      depth++;
    }
    return null;
  }

  function hideCard(el) {
    if (el.dataset.sectionChecked) return;
    el.dataset.sectionChecked = '1';
    const card = findCard(el);
    if (card) card.style.setProperty('display', 'none', 'important');
  }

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
      if (a.dataset.sectionChecked) return;
      if (!isReelsHubLink(a)) return;
      a.dataset.sectionChecked = '1';
      // Hide the whole list item so no empty gap is left in the menu
      const target = a.closest('li') || a;
      target.style.setProperty('display', 'none', 'important');
    });
  }

  function hideSections() {
    hideSidebarReels();

    // Headings: text directly in the h2/h3, or inside a span within it
    document.querySelectorAll('h2, h3').forEach(h => {
      if (h.dataset.sectionChecked) return;
      const text = (h.textContent || '').trim().toLowerCase();
      if (TARGET_TITLES.has(text)) hideCard(h);
    });

    // Fallback: the Reels carousel itself
    document.querySelectorAll('[role="grid"][aria-label="Reels"]').forEach(hideCard);
  }

  // Debounce: Facebook mutates the DOM constantly
  let timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(hideSections, 150);
  }

  hideSections();
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
})();
