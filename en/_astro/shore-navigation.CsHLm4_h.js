const header = document.querySelector('.shore-nav');
const links = header.querySelector('.shore-links');
const language = header.querySelector('.shore-language');
if (language && !location.pathname.includes('/account/')) {
  const englishPath = language.href;
  const syncLanguage = () => {
    const target = mrglAddress(englishPath);
    for (const [k,v] of new URLSearchParams(location.search)) {
      if (/^(q|id|spell|quest|level|lvl|class|spec|build|zone|npc|book|entrance|recipe|craft|item|profession|skill|demo|from|tab)$/.test(k))
        target.searchParams.set(k,v);
    }
    if (/^#[\w-]+(?:\/[\w-]+)*$/.test(location.hash)) target.hash = location.hash;
    language.href = target.href;
  };
  syncLanguage();
  language.addEventListener('click',syncLanguage);
  window.addEventListener('hashchange',syncLanguage);
}
const menu = header.querySelector('.shore-menu');
const theme = header.querySelector('.shore-theme');
let compact = false;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const account = header.querySelector('.shore-account');
const themeOptions = header.querySelectorAll('[data-theme-option]');
const sections = [...links.querySelectorAll('.shore-expand')];
const groups = [...sections, theme];
const root = document.documentElement;

function applyTheme(value) {
  const mode = value === 'light' || value === 'dark' ? value : 'system';
  root.dataset.themeMode = mode;
  root.dataset.theme = mode === 'system' ? (systemDark.matches ? 'dark' : 'light') : mode;
  for (const option of themeOptions) {
    option.setAttribute('aria-pressed', String(option.dataset.themeOption === mode));
  }
}

function restoreTheme() {
  let value = root.dataset.themeMode;
  try { value = localStorage.getItem('theme'); } catch {}
  applyTheme(value);
}

applyTheme(root.dataset.themeMode);
for (const option of themeOptions) {
  option.addEventListener('click', () => {
    const mode = option.dataset.themeOption;
    applyTheme(mode);
    try {
      if (mode === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', mode);
    } catch {}
    const url = mrglAddress(location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.delete('theme');
      history.replaceState(history.state, '', url);
    }
    openGroup(null);
    theme.focus({preventScroll:true});
  });
}
systemDark.addEventListener('change', () => {
  if (root.dataset.themeMode === 'system') applyTheme('system');
});
window.addEventListener('storage', event => {
  if (event.key === 'theme' || event.key === null) restoreTheme();
});

let activeGroup = null;
let hoverTimer;

function openGroup(selected) {
  clearTimeout(hoverTimer);
  if (selected === activeGroup && selected) return;
  activeGroup = selected;
  for (const link of groups) {
    if (compact && link !== theme) continue;
    const open = link === selected;
    link.setAttribute('aria-expanded', String(open));
    const panel = document.getElementById(link.getAttribute('aria-controls'));
    panel.inert = !open;
    panel.hidden = !open;
  }
}

for (const link of groups) {
  const group = link.closest('.shore-group');
  const submenu = group.querySelector('.shore-submenu');
  // Follow the link on click, touch or Enter. Arrows reach the shortcuts.
  link.addEventListener('keydown', event => {
    if (compact && link !== theme) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openGroup(link);
    const items = submenu.querySelectorAll('a,button');
    items[event.key === 'ArrowDown' ? 0 : items.length - 1]?.focus();
  });
  if (link === theme) {
    link.addEventListener('click', event => {
      if (links.matches(':popover-open')) links.hidePopover();
      openGroup(activeGroup === link ? null : link);
      if (event.detail === 0 && activeGroup === link) submenu.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    continue;
  }
  group.addEventListener('pointerenter', event => {
    if (compact || event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    if (activeGroup === link || activeGroup === theme) return;
    // Crossing the navigation on the way to a link should not open a menu.
    hoverTimer = setTimeout(() => {
      if (!activeGroup?.closest('.shore-group').querySelector('.shore-submenu:focus-within')) {
        openGroup(link);
      }
    }, 100);
  });
  group.addEventListener('pointerleave', event => {
    if (compact || event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    if (activeGroup !== link) return;
    hoverTimer = setTimeout(() => {
      if (!submenu.contains(document.activeElement)) openGroup(null);
    }, 120);
  });
}

function positionMenu() {
  links.style.setProperty('--shore-menu-top', header.offsetHeight + 'px');
}
function collapse() {
  if (links.matches(':popover-open')) links.hidePopover();
  openGroup(null);
}
// The menu button is shown by the same CSS that switches the navigation layout.
function setMode() {
  const visible = menu.getClientRects().length > 0;
  if (compact === visible) {
    if (compact) positionMenu();
    return;
  }
  collapse();
  const focused = document.activeElement;
  compact = visible;
  // Only the account link moves into the mobile menu.
  if (compact) {
    links.setAttribute('popover', 'auto');
    for (const link of sections) link.removeAttribute('aria-expanded');
    if (account) links.append(account);
  } else {
    links.removeAttribute('popover');
    for (const link of sections) link.setAttribute('aria-expanded', 'false');
    if (account) menu.before(account);
  }
  if (header.contains(focused) && !focused.getClientRects().length)
    (compact ? menu : links.querySelector('a')).focus({preventScroll:true});
  menu.setAttribute('aria-expanded', 'false');
}
setMode();
new ResizeObserver(setMode).observe(menu);
links.addEventListener('beforetoggle', event => {
  const opening = event.newState === 'open';
  menu.setAttribute('aria-expanded', String(opening));
  if (opening) { openGroup(null); positionMenu(); }
});
links.addEventListener('toggle', () => {
  if (links.matches(':popover-open')) {
    links.scrollTop = 0;
    links.querySelector('a').focus({preventScroll:true});
  }
});
links.addEventListener('click', event => {
  if (event.target.closest('a')) collapse();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  clearTimeout(hoverTimer);
  if (activeGroup) {
    event.preventDefault();
    const button = activeGroup;
    const group = button.closest('.shore-group');
    const restoreFocus = group.contains(document.activeElement);
    openGroup(null);
    if (restoreFocus) button.focus({preventScroll:true});
  } else if (links.matches(':popover-open')) {
    event.preventDefault();
    collapse();
    menu.focus({preventScroll:true});
  }
});
document.addEventListener('pointerdown', event => {
  if (!activeGroup?.closest('.shore-group').contains(event.target)) openGroup(null);
});
document.addEventListener('focusin', event => {
  if (activeGroup && !activeGroup.closest('.shore-group').contains(event.target)) openGroup(null);
  if (links.matches(':popover-open') && !links.contains(event.target) && !menu.contains(event.target)) collapse();
});

window.addEventListener('pageshow', event => {
  if (event.persisted) { collapse(); restoreTheme(); }
});

// Track travelled CSS pixels, independent of wheel events and input device.
function enableScrollNavigation() {
  // Measure the full bar even while it is translated offscreen. It may
  // reappear during an upward jump, including after a viewport resize.
  const measureHeader = () => root.style.setProperty('--hh', header.offsetHeight + 'px');
  measureHeader();
  new ResizeObserver(measureHeader).observe(header);
  const hideAfter = 48;
  const showAfter = 300;
  const nearTop = 12;
  const readY = () => Math.max(0, Math.min(window.scrollY,
    document.documentElement.scrollHeight - window.innerHeight));
  let origin = readY();
  let last = origin;
  let direction = 0;

  function reveal() {
    header.removeAttribute('data-nav-away');
    origin = last = readY();
    header.toggleAttribute('data-at-top', last <= nearTop);
    direction = 0;
  }
  function onScroll() {
    const y = readY();
    if (y <= nearTop || header.querySelector(':focus-visible, [aria-expanded="true"]')) {
      reveal();
      return;
    }
    header.removeAttribute('data-at-top');
    const delta = y - last;
    // Ignore tiny reversals without losing slow continuous movement.
    if (Math.abs(delta) < 4) return;
    if (Math.sign(delta) !== direction) {
      direction = Math.sign(delta);
      origin = last;
    }
    last = y;
    if (direction > 0 && y - origin >= hideAfter) header.setAttribute('data-nav-away', '');
    if (direction < 0 && origin - y >= showAfter) reveal();
  }
  header.addEventListener('focusin', reveal);
  header.addEventListener('keydown', reveal);
  new MutationObserver(() => {
    if (header.querySelector('[aria-expanded="true"]')) reveal();
  }).observe(header, {subtree:true, attributes:true, attributeFilter:['aria-expanded']});
  window.addEventListener('scroll', onScroll, {passive:true});
  // A first pageshow may arrive after the user has already scrolled while
  // artwork loads. Only restore the bar on a back/forward cache return.
  window.addEventListener('pageshow', event => { if (event.persisted) reveal(); });
  reveal();
}

enableScrollNavigation();

function mrglAddress(...args){const u=new URL(...args);if(u.origin===location.origin&&u.pathname.startsWith("/en/")&&/\.(png|jpg|gif|webp|avif|svg|jpeg|woff2|zip|ics)$/i.test(u.pathname))u.pathname=u.pathname.slice(3);return u}
