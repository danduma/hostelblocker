// Hides hostel cards on Booking.com search results.
// A card is a hostel if Booking types the property as a hostel
// (accommodationTypeId 203) or if the room it offers is a dorm bed.
// Only the room title is checked: Booking's configuration line sometimes says
// "Bed in dorm" for plain hotel singles.
const HOSTEL_TYPE_ID = 203;
const HIDDEN_CLASS = 'hostelblocker-hidden';
const DORM_RE = /\bdorm(s|itory|itories)?\b/i;

let enabled = true;
let types = {};

const style = document.createElement('style');
style.textContent = `.${HIDDEN_CLASS} { display: none !important; }`;
(document.head || document.documentElement).appendChild(style);

function pageNameOf(card) {
  const a = card.querySelector('a[data-testid="title-link"], a[href*="/hotel/"]');
  const m = a && a.getAttribute('href').match(/\/hotel\/[a-z]{2}\/([^./?#]+)/i);
  return m ? m[1] : null;
}

function isHostel(card) {
  const pageName = pageNameOf(card);
  if (pageName && types[pageName] === HOSTEL_TYPE_ID) return true;
  for (const el of card.querySelectorAll('[data-testid="recommended-units"] h4')) {
    if (DORM_RE.test(el.textContent)) return true;
  }
  return false;
}

function apply() {
  for (const card of document.querySelectorAll('[data-testid="property-card"]')) {
    card.classList.toggle(HIDDEN_CLASS, enabled && isHostel(card));
  }
}

// Booking loads more results on scroll. When a whole batch is hidden the page
// doesn't grow and the loader never fires again, leaving an empty list. While
// the end of the visible results is on screen, poke it with a scroll event;
// stop after a few tries that bring no new cards (end of results).
let lastCount = 0;
let idlePokes = 0;
setInterval(() => {
  const cards = document.querySelectorAll('[data-testid="property-card"]');
  if (cards.length !== lastCount) { lastCount = cards.length; idlePokes = 0; }
  if (!enabled || !cards.length || idlePokes >= 5) return;
  const visible = [...cards].filter(c => !c.classList.contains(HIDDEN_CLASS));
  const bottom = visible.length ? visible[visible.length - 1].getBoundingClientRect().bottom : 0;
  if (bottom < window.innerHeight + 800) {
    idlePokes++;
    window.dispatchEvent(new Event('scroll'));
  }
}, 1000);

let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => { scheduled = false; apply(); });
}

window.addEventListener('message', e => {
  if (e.source === window && e.data?.source === 'hostelblocker') {
    types = { ...types, ...e.data.types };
    schedule();
  }
});
window.postMessage({ source: 'hostelblocker-request' }, location.origin);

new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

chrome.storage.local.get({ enabled: true }, s => { enabled = s.enabled; schedule(); });
chrome.storage.onChanged.addListener(c => {
  if (c.enabled) { enabled = c.enabled.newValue; schedule(); }
});
