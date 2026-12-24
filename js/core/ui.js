/*
 * Shared UI helpers used by every page:
 * formatting, user avatars, icons, modals, toasts and the top bar.
 */
(function () {
  'use strict';

  const T = (window.Texter = window.Texter || {});
  const cfg = (window.TEXTER_DATA && window.TEXTER_DATA.config) || {};
  const locale = cfg.locale || 'en-US';
  const currency = cfg.currency || 'USD';

  const moneyFmt = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 });
  const compactFmt = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  const currencySymbol = (moneyFmt.formatToParts(0).find((p) => p.type === 'currency') || {}).value || '$';

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  const ICONS = {
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
    store: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v7h14v-7"/><path d="M10 20v-4h4v4"/></svg>',
    grid: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="16" height="11" rx="1"/><line x1="4" y1="18" x2="20" y2="18"/><line x1="4" y1="21" x2="14" y2="21"/></svg>',
    tag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    heart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    heartFill: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    comment: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    plug: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/></svg>',
    chevron: '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>',
    value: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="M10 3 8 9l4 12 4-12-2-6"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    receive: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/></svg>',
    sendArrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
    share: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  }

  function cssSize(size) {
    return typeof size === 'number' ? size + 'px' : String(size);
  }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    return (parts.map((p) => p[0]).slice(0, 2).join('') || '?').toUpperCase();
  }

  function money(amount) {
    return moneyFmt.format(Number(amount) || 0);
  }

  function compact(n) {
    return compactFmt.format(Number(n) || 0);
  }

  function clockTime(ts) {
    return new Date(ts).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  }

  // "3h", "2d" — used next to comments
  function timeAgo(ts) {
    const sec = (Date.now() - ts) / 1000;
    if (sec < 45) return 'now';
    const min = sec / 60;
    if (min < 60) return Math.round(min) + 'm';
    const hr = min / 60;
    if (hr < 24) return Math.round(hr) + 'h';
    const day = hr / 24;
    if (day < 7) return Math.round(day) + 'd';
    return Math.round(day / 7) + 'w';
  }

  // "3 hours ago" — used under posts
  function timeAgoLong(ts) {
    const sec = (Date.now() - ts) / 1000;
    if (sec < 45) return 'Just now';
    const ago = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
    const min = Math.max(1, Math.round(sec / 60));
    if (min < 60) return ago(min, 'minute');
    const hr = Math.round(sec / 3600);
    if (hr < 24) return ago(hr, 'hour');
    const day = Math.round(sec / 86400);
    if (day < 7) return ago(day, 'day');
    return new Date(ts).toLocaleDateString(locale, { month: 'long', day: 'numeric' });
  }

  // Stable negative animation delay from a string, so neighbouring
  // superchats don't all move in lock-step.
  function hashDelay(seed) {
    let h = 0;
    const s = String(seed || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return -(Math.abs(h) % 5000);
  }

  function param(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function setParams(params) {
    const url = new URL(location.href);
    Object.entries(params).forEach(([k, v]) => {
      if (v == null || v === '') url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    });
    history.replaceState(null, '', url.pathname.split('/').pop() + url.search);
  }

  function profileUrl(userId, postId) {
    return `profile.html?user=${encodeURIComponent(userId)}${postId ? `&post=${encodeURIComponent(postId)}` : ''}`;
  }

  function chatUrl(userId) {
    return `messages.html?chat=${encodeURIComponent(userId)}`;
  }

  // A post inside the marketplace feed (opens it in a dialog)
  function postUrl(postId) {
    return `index.html?post=${encodeURIComponent(postId)}`;
  }

  function isMobile() {
    return window.innerWidth <= 780;
  }

  function userAvatar(user, { size = 48, status = false, className = '' } = {}) {
    const s = cssSize(size);
    const style = `width:${s};height:${s};font-size:calc(${s} * 0.36);background:${esc(user.color || '#6b7078')}`;
    const inner = user.avatar ? `<img src="${esc(user.avatar)}" alt="">` : esc(initials(user.name));
    const dot = status ? `<span class="dot${user.status === 'online' ? '' : ' offline'}"></span>` : '';
    return `<span class="avatar ${className}" style="${style}" aria-hidden="true">${inner}${dot}</span>`;
  }

  // ---------------------------------------------------------
  // Toast (top of the screen, so it never overlaps the plaque)
  // ---------------------------------------------------------
  let toastEl = null;
  let toastTimer = null;
  function toast(message, { href = '', action = 'View', duration = 3800 } = {}) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<span>${esc(message)}</span>${href ? `<a href="${esc(href)}">${esc(action)}</a>` : ''}`;
    toastEl.classList.remove('show');
    void toastEl.offsetWidth; // restart the transition
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  // ---------------------------------------------------------
  // Modal: bottom sheet on phones, centred dialog on desktop.
  // Modals stack, so a confirm can open on top of a post.
  // ---------------------------------------------------------
  const stack = [];
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  function openModal({ title = '', body = '', className = '', onClose = null, returnFocus = null } = {}) {
    const z = 60 + stack.length * 2;
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.style.zIndex = z;

    const dlg = document.createElement('div');
    const titleId = 'modal-title-' + Math.random().toString(36).slice(2, 8);
    dlg.className = ('modal ' + className).trim();
    dlg.style.zIndex = z + 1;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.tabIndex = -1;
    dlg.setAttribute('aria-labelledby', titleId);
    dlg.innerHTML = `
      <div class="modal-head">
        <h2 class="modal-title" id="${titleId}">${esc(title)}</h2>
        <button type="button" class="icon-btn modal-close" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="modal-body"></div>`;

    const bodyEl = dlg.querySelector('.modal-body');
    if (typeof body === 'string') bodyEl.innerHTML = body;
    else if (body) bodyEl.appendChild(body);

    document.body.append(backdrop, dlg);
    document.body.classList.add('modal-open');

    const previousFocus = returnFocus || document.activeElement;
    let closed = false;

    const api = {
      el: dlg,
      body: bodyEl,
      close,
      setTitle(text) { dlg.querySelector('.modal-title').textContent = text; },
    };

    function onKey(e) {
      if (stack[stack.length - 1] !== api) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      } else if (e.key === 'Tab') {
        const items = Array.from(dlg.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    function close() {
      if (closed) return;
      closed = true;
      dlg.classList.remove('open');
      backdrop.classList.remove('open');
      document.removeEventListener('keydown', onKey, true);
      const i = stack.indexOf(api);
      if (i > -1) stack.splice(i, 1);
      if (!stack.length) document.body.classList.remove('modal-open');
      setTimeout(() => { dlg.remove(); backdrop.remove(); }, 280);
      if (previousFocus && document.contains(previousFocus) && previousFocus.focus) {
        previousFocus.focus({ preventScroll: true });
      }
      if (onClose) onClose();
    }

    backdrop.addEventListener('click', close);
    dlg.querySelector('.modal-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    stack.push(api);

    requestAnimationFrame(() => {
      backdrop.classList.add('open');
      dlg.classList.add('open');
      const target = dlg.querySelector('[autofocus]') || dlg;
      if (target) target.focus({ preventScroll: true });
    });

    return api;
  }

  function closeAllModals() {
    stack.slice().reverse().forEach((m) => m.close());
  }

  // ---------------------------------------------------------
  // Clipboard with a fallback for file:// pages
  // ---------------------------------------------------------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); }
      catch (err) { reject(err); }
      ta.remove();
    });
  }

  // ---------------------------------------------------------
  // Top bar shared by the marketplace and profile pages:
  //   [Back] Logo  Messages  Connect v ........ Profile value v  (you)
  // ---------------------------------------------------------
  const CONNECT_LINKS = [
    'Signup',
    'New password',
    'Your secret phrases',
    'Activate your account',
    'Choose your username',
    'Connect with Bitfriendly account',
    'Restore your account',
  ];

  function setDropdown(dd, open) {
    const btn = dd.querySelector('.dd-btn');
    const panel = dd.querySelector('.dd-panel');
    dd.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }

  function closeDropdowns(except) {
    document.querySelectorAll('.dd.open').forEach((dd) => { if (dd !== except) setDropdown(dd, false); });
  }

  let dropdownsReady = false;
  function initDropdownsOnce() {
    if (dropdownsReady) return;
    dropdownsReady = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dd')) closeDropdowns();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = document.querySelector('.dd.open');
      if (!open) return;
      closeDropdowns();
      open.querySelector('.dd-btn').focus();
    });
  }

  function historyRowHTML(t) {
    const sc = T.Superchats.get(t.superchatId);
    const other = T.Store.user(t.otherId);
    const sold = t.kind === 'sell';
    return `
      <li class="hist-row">
        <span class="hist-sc night-sky tinted" style="${sc.styleVars()}">${sc.render({ size: 34, animated: false, decorative: true })}</span>
        <span class="hist-text">
          <strong>${sold ? 'Sold' : 'Bought'} ${esc(sc.animal)}</strong>
          <small>${sold ? 'to' : 'from'} ${esc(other ? other.name : 'someone')} · ${esc(timeAgoLong(t.ts))}</small>
        </span>
        <span class="hist-amount ${sold ? 'in' : 'out'}">${sold ? '+' : '−'}${money(t.price)}</span>
      </li>`;
  }

  function valuePanelHTML() {
    const pf = T.Store.portfolio();
    const history = T.Store.transactions(10);
    return `
      <div class="dd-view" data-view="main">
        <p class="dd-title">Profile value</p>
        <dl class="value-list">
          <div><dt>Superchats</dt><dd>${pf.count}</dd></div>
          <div><dt>Liquidity value</dt><dd>${money(pf.value)}</dd></div>
          <div><dt>Inscription value</dt><dd class="muted">—</dd></div>
        </dl>
        <div class="value-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-soon="Receive">${ICONS.receive}Receive</button>
          <button type="button" class="btn btn-secondary btn-sm" data-soon="Send">${ICONS.sendArrow}Send</button>
        </div>
        <button type="button" class="dd-item dd-item--row" data-go="history">
          <span class="dd-item-label">${ICONS.clock}History</span>${ICONS.chevronRight}
        </button>
      </div>
      <div class="dd-view" data-view="history" hidden>
        <button type="button" class="dd-back" data-go="main">${ICONS.back}<span>History</span></button>
        ${history.length
          ? `<ul class="hist-list">${history.map(historyRowHTML).join('')}</ul>`
          : '<p class="dd-empty">No transactions yet. Buy a superchat in the Marketplace and it shows up here.</p>'}
      </div>`;
  }

  function renderTopbar(el, { current = '' } = {}) {
    const Store = T.Store;
    const me = Store.me();
    const isMarket = current === 'market';
    el.classList.toggle('topbar--has-back', !isMarket);

    el.innerHTML = `
      ${isMarket ? '' : `<button type="button" class="topbar-back" aria-label="Go back">${ICONS.back}<span>Back</span></button>`}
      <a class="brand" href="index.html"><span class="brand-mark">T</span><span class="brand-name">${esc(cfg.appName || 'Texter')}</span></a>
      <nav class="topbar-nav" aria-label="Main">
        <a class="nav-link" href="messages.html" aria-label="Messages">${ICONS.chat}<span>Messages</span></a>
        <div class="dd" data-dd="connect">
          <button type="button" class="dd-btn" aria-haspopup="true" aria-expanded="false" aria-controls="connectPanel" aria-label="Connect">${ICONS.plug}<span>Connect</span>${ICONS.chevron}</button>
          <div class="dd-panel" id="connectPanel" hidden>
            <ul class="dd-list">
              ${CONNECT_LINKS.map((label) => `<li><button type="button" class="dd-item" data-soon="${esc(label)}">${esc(label)}</button></li>`).join('')}
            </ul>
          </div>
        </div>
      </nav>
      <span class="topbar-spacer"></span>
      <div class="dd dd--right" data-dd="value">
        <button type="button" class="dd-btn dd-btn--value" aria-haspopup="true" aria-expanded="false" aria-controls="valuePanel" aria-label="Profile value">${ICONS.value}<span>Profile value</span>${ICONS.chevron}</button>
        <div class="dd-panel" id="valuePanel" hidden></div>
      </div>
      <a class="me-link" href="${profileUrl(me.id)}" aria-label="Your profile">${userAvatar(me, { size: 32 })}</a>`;

    const back = el.querySelector('.topbar-back');
    if (back) {
      back.addEventListener('click', () => {
        if (history.length > 1) history.back();
        else location.href = 'index.html';
      });
    }

    el.querySelectorAll('.dd').forEach((dd) => {
      const btn = dd.querySelector('.dd-btn');
      const panel = dd.querySelector('.dd-panel');

      btn.addEventListener('click', () => {
        const willOpen = !dd.classList.contains('open');
        closeDropdowns(dd);
        // The value panel is rebuilt on every open so it is never stale.
        if (willOpen && dd.dataset.dd === 'value') panel.innerHTML = valuePanelHTML();
        setDropdown(dd, willOpen);
      });

      panel.addEventListener('click', (e) => {
        const go = e.target.closest('[data-go]');
        if (go) {
          panel.querySelectorAll('.dd-view').forEach((v) => { v.hidden = v.dataset.view !== go.dataset.go; });
          const focusTarget = panel.querySelector(`[data-view="${go.dataset.go}"] button`);
          if (focusTarget) focusTarget.focus();
          return;
        }
        const soon = e.target.closest('[data-soon]');
        if (soon) {
          toast(`${soon.dataset.soon} isn't available yet.`);
          setDropdown(dd, false);
          btn.focus();
        }
      });
    });
    initDropdownsOnce();
  }

  T.UI = {
    ICONS,
    esc,
    cssSize,
    initials,
    money,
    compact,
    currencySymbol,
    clockTime,
    timeAgo,
    timeAgoLong,
    hashDelay,
    param,
    setParams,
    profileUrl,
    chatUrl,
    postUrl,
    isMobile,
    userAvatar,
    toast,
    openModal,
    closeAllModals,
    copyText,
    renderTopbar,
  };
})();
