// Runs in the page's own JS world. Collects Booking's property type for every
// search result (pageName -> accommodationTypeId) from the server-rendered
// Apollo store and from GraphQL responses, and hands it to content.js.
(() => {
  const types = {};

  function collect(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const x of node) collect(x); return; }
    if (typeof node.accommodationTypeId === 'number' && typeof node.pageName === 'string') {
      types[node.pageName] = node.accommodationTypeId;
    }
    for (const k in node) collect(node[k]);
  }

  function ingest(text) {
    if (!text || text.indexOf('accommodationTypeId') === -1) return;
    try { collect(JSON.parse(text)); } catch { return; }
    window.postMessage({ source: 'hostelblocker', types }, location.origin);
  }

  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
    if (url.includes('/dml/graphql')) res.clone().text().then(ingest, () => {});
    return res;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    if (String(url).includes('/dml/graphql')) {
      this.addEventListener('load', () => {
        if (this.responseType === '' || this.responseType === 'text') ingest(this.responseText);
      });
    }
    return origOpen.call(this, method, url, ...rest);
  };

  function readStores() {
    for (const s of document.querySelectorAll('script[data-capla-store-data="apollo"]')) ingest(s.textContent);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', readStores);
  else readStores();

  // content.js asks for the current map when it starts.
  window.addEventListener('message', e => {
    if (e.source === window && e.data?.source === 'hostelblocker-request') {
      window.postMessage({ source: 'hostelblocker', types }, location.origin);
    }
  });
})();
