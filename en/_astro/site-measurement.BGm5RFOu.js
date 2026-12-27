// Loaded as a native module in production. Neither provider is loaded without consent.
const host = 'https://mrgl.net';
const counter = 115533742;
const previousPreference = 'mrgl.stats.metrika.v1';
const preference = 'mrgl.stats.v2';
const measurementId = 'G-ZGHTPHQ4R9';
const route = url => url.pathname.replace(/\/+$/, '') || '/';
const privatePage = /^\/(?:en\/)?(?:account|search|ask|404)(?:[/.]|$)/i;
const sensitive = /(?:token|password|email|oauth|session|authorization|code=|@)/i;

// Preserve known source domains when an app omits the referrer. Keep arbitrary
// dotted values out of all campaign fields.
const aiSources = new Set(['chatgpt.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com']);

export function publicPage(href, canonical, referrer) {
  const page = mrglAddress(href);
  if (page.origin !== host || !canonical || privatePage.test(page.pathname)) return;
  const url = mrglAddress(canonical);
  if (url.origin !== host || url.search || url.hash || route(page) !== route(url)) return;
  // Never start on an authentication callback, even if it landed on the home page.
  try {
    if (sensitive.test(decodeURIComponent(page.search + page.hash))) return;
  } catch { return; }
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = page.searchParams.get(key);
    if (key === 'utm_source' && value && aiSources.has(value.toLowerCase())) {
      url.searchParams.set(key, value.toLowerCase());
    } else if (value && /^[a-z0-9_-]{1,60}$/i.test(value)) {
      url.searchParams.set(key, value);
    }
  }
  let source = '';
  if (referrer) {
    try {
      const from = mrglAddress(referrer);
      if (/^https?:$/.test(from.protocol)) source = from.origin + '/';
    } catch { /* No usable referrer. */ }
  }
  return { url: url.href, source };
}

export function linkGoal(event, current) {
  if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return;
  const link = event.target.closest?.('a[href]');
  if (link?.origin !== host || route(link) === route(current)) return;
  if (route(link) === "/en/app") return 'app_link_click';
  if (route(link) === '/account') return 'account_link_click';
  // Report only the kind of next step. Never forward the destination or query.
  if (!/^\/(?:en\/)?items\/\d+$/.test(route(current)) || !link.closest?.('.item-card')) return;
  const target = route(link).replace(/^\/en\//, '/');
  if (target === '/world') {
    if (link.closest('.book-turn')) return 'book_recipient_click';
    if (link.closest('.book-finds')) return 'book_location_click';
    return 'item_map_click';
  }
  if (target.startsWith('/guides/books/librarians/')) return 'book_recipient_click';
  if (target.startsWith('/guides/') || target.startsWith('/professions/')) return 'item_guide_click';
  if (target === '/reference' && mrglAddress(link.href).searchParams.has('recipe')) return 'item_recipe_click';
  if (/^\/items\/\d+$/.test(target)) return link.closest('.book-next') ? 'book_next_click' : 'item_related_click';
}

export function googleConfig(page) {
  return {
    page_location: page.url, page_referrer: page.source,
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: 'mrgl.net', cookie_flags: 'SameSite=Lax;Secure',
  };
}

function google(page) {
  if (window.gtag || document.querySelector('script[src*="/gtag/js"]')) return;
  const queue = window.dataLayer ||= [];
  function gtag() { queue.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
  // Apply the sanitized URL and referrer before the first automatic initialization.
  const config = googleConfig(page);
  gtag('set', config);
  gtag('js', new Date());
  gtag('config', measurementId, config);
  gtag('event', 'page_view', { send_to: measurementId });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'origin';
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
  return goal => gtag('event', goal, { send_to: measurementId });
}

function start(page) {
  if (window.ym || document.querySelector('script[src*="/metrika/tag.js"]')) return;
  const ym = window.ym = function () { (ym.a ||= []).push(arguments); };
  ym.l = Date.now();
  ym(counter, 'init', {
    defer: true, url: page.url, referrer: page.source, accurateTrackBounce: true,
    trackHash: false, webvisor: false, clickmap: false, trackLinks: false,
    disableYtm: true, ecommerce: false, sendTitle: false,
  });
  ym(counter, 'hit', page.url, { referer: page.source });
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'origin';
  script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter;
  document.head.append(script);
  const sendGoogle = google(page);
  document.addEventListener('click', event => {
    const goal = linkGoal(event, location);
    if (!goal || readChoice() !== 'yes') return;
    ym(counter, 'reachGoal', goal);
    sendGoogle?.(goal);
  });
}

function readChoice() {
  try {
    // Previous consent covered only Yandex. Keep refusals and ask again before adding Google.
    return localStorage.getItem(preference) ?? (localStorage.getItem(previousPreference) === 'no' ? 'no' : null);
  } catch { return null; }
}

function setup() {
  if (window.top !== window || location.origin !== host) return;
  const page = publicPage(location.href, document.querySelector('link[rel="canonical"]')?.href, document.referrer);
  if (!page || document.querySelector('.mrgl-choice')) return;
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'mrgl-cookies';
  settings.textContent = "Cookie settings";
  settings.setAttribute('data-pagefind-ignore', '');
  (document.querySelector('.footer-disclaimer') || document.body).append(settings);

  const panel = document.createElement('section');
  panel.className = 'mrgl-choice';
  panel.setAttribute('aria-label', "Site analytics");
  panel.setAttribute('data-pagefind-ignore', '');
  panel.innerHTML = `
    <svg aria-hidden="true" class="mrgl-biscuit" viewBox="0 0 32 32" width="64" height="64" shape-rendering="crispEdges">
      <path fill="#61371f" d="M12 4h7v5h3v3h4v3h2v7h-2v3h-3v2h-4v2h-8v-2H8v-2H5v-3H3V12h2V9h2V7h3V5h2z"/>
      <path fill="#bc6824" d="M11 6h6v5h3v3h5v3h1v5h-2v2h-3v2h-3v1h-6v-1H9v-2H7v-3H5v-8h2v-3h2V8h2z"/>
      <path fill="#f2ac4c" d="M11 6h6v5h3v3h5v5h-2v3h-3v2H10v-2H7v-3H5v-6h2v-3h2V8h2z"/>
      <path fill="#ffdc82" d="M11 6h6v2h-5v2H9v3H7v5H5v-5h2v-3h2V8h2zm7 9h5v2h-5zm-8 5h3v2h-3z"/>
      <path fill="#74391f" d="M11 11h4v4h-4zm-3 5h3v3H8zm7 3h4v4h-4zm6-2h2v2h-2zM22 6h3v3h-3z"/>
      <path fill="#af5c28" d="M11 11h3v2h-3zm4 8h3v2h-3z"/>
      <path fill="#e99b37" d="M23 6h2v2h-2zm-3-4h2v2h-2zm7 8h2v2h-2z"/>
      <path fill="currentColor" d="M27 1h1v2h2v1h-2v2h-1V4h-2V3h2zM3 4h1v1h1v1H4v1H3V6H2V5h1zm24 21h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>
    </svg>
    <div class="mrgl-cookie-copy">
      <strong>Allow analytics cookies?</strong>
      <details>
        <summary>Learn more</summary>
        <p>Yandex Metrica and Google Analytics receive page URLs, referral sources, and clicks on app and account links. MRGL counts blog views using a random code that expires after 30 minutes. You can change your choice at the bottom of the page.</p>
        <a href="/privacy/" hreflang="ru" target="_blank" rel="noopener noreferrer">Privacy policy (in Russian)</a>
      </details>
    </div>
    <div class="mrgl-cookie-actions">
      <button type="button" value="no">Decline</button>
      <button type="button" value="yes">Allow</button>
    </div>
    <button type="button" value="close" aria-label="Close without saving">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    </button>`;
  const title = panel.querySelector('strong');
  const initial = readChoice();
  function showPreference() {
    const active = readChoice() === 'yes';
    panel.querySelector('details').open = false;
    title.textContent = active ? "Analytics enabled" : "Allow analytics cookies?";
    panel.querySelector('[value=no]').textContent = active ? "Disable" : "Decline";
    panel.querySelector('[value=yes]').textContent = active ? "Keep enabled" : "Allow";
    panel.hidden = false;
  }
  function dismissed() {
    try { return sessionStorage.getItem(preference) === 'closed'; } catch { return false; }
  }
  panel.hidden = initial === 'yes' || initial === 'no' || dismissed();
  document.body.append(panel);
  if (initial === 'yes') start(page);
  settings.addEventListener('click', () => {
    showPreference();
    panel.querySelector('button').focus({preventScroll:true});
  });
  const close = () => {
    panel.hidden = true;
    try { sessionStorage.setItem(preference, 'closed'); } catch { /* This page only. */ }
    if (readChoice()) settings.focus({preventScroll:true});
  };
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  panel.addEventListener('click', event => {
    const choice = event.target.closest('button')?.value;
    if (!event.isTrusted) return;
    if (choice === 'close') return close();
    if (!['yes','no'].includes(choice)) return;
    const previous = readChoice();
    try {
      localStorage.setItem(preference, choice);
      if (choice === 'no') localStorage.setItem(previousPreference, 'no');
    } catch { /* Stay off without storage. */ }
    if (choice === 'yes' && readChoice() !== 'yes') {
      title.textContent = "Your browser couldn’t save this choice. Analytics are off.";
      return;
    }
    panel.hidden = true;
    if (choice === 'yes' && previous !== 'yes') start(page);
    if (choice === 'no' && previous === 'yes') stop();
  });
  function stop() {
    window['ga-disable-' + measurementId] = true;
    location.reload();
  }
  // A change in another tab or a restored back/forward cache must not revive a counter.
  const sync = () => {
    const choice = readChoice();
    if (choice !== 'yes' && window.ym) { stop(); return; }
    panel.hidden = choice === 'yes' || choice === 'no' || dismissed();
    if (choice === 'yes') start(page);
  };
  window.addEventListener('storage', e => { if (e.key === preference || e.key === null) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
}

if (typeof window !== 'undefined') setup();

function mrglAddress(...args){const u=new URL(...args);if(u.origin===location.origin&&u.pathname.startsWith("/en/")&&/\.(png|jpg|gif|webp|avif|svg|jpeg|woff2|zip|ics)$/i.test(u.pathname))u.pathname=u.pathname.slice(3);return u}
