/*
 * Home / chat page.
 * Contacts, messages and canned replies come from the Store
 * (data/users.js + data/conversations.js); superchats come from
 * data/superchats.js through the Superchats catalog.
 */
(() => {
  'use strict';

  const { UI, Store, Superchats, FX } = window.Texter;
  const esc = UI.esc;
  const $ = (id) => document.getElementById(id);

  // Runtime-only state per contact (typing, unread, reply timers).
  const runtime = {};
  const rt = (id) => runtime[id] || (runtime[id] = { typing: false, unread: 0, replyTimer: null });

  let activeId = null;

  // ---- DOM refs ----
  const appEl = $('app');
  const contactListEl = $('contactList');
  const searchInput = $('searchInput');
  const meLink = $('meLink');
  const chatPanel = $('chatPanel');
  const noSelection = $('noSelection');
  const backBtn = $('backBtn');
  const chatProfileLink = $('chatProfileLink');
  const chatAvatar = $('chatAvatar');
  const chatName = $('chatName');
  const chatStatus = $('chatStatus');
  const messagesEl = $('messages');
  const composerInput = $('composerInput');
  const sendBtn = $('sendBtn');
  const plusBtn = $('plusBtn');
  const attachTray = $('attachTray');
  const superchatBtn = $('superchatBtn');
  const attachBtn = $('attachBtn');
  const fileInput = $('fileInput');

  // ---------------------------------------------------------
  // Sidebar
  // ---------------------------------------------------------
  function renderMeLink() {
    const me = Store.me();
    meLink.href = UI.profileUrl(me.id);
    meLink.innerHTML = UI.userAvatar(me, { size: 34 });
  }

  function lastMessage(id) {
    const list = Store.conversation(id);
    return list[list.length - 1];
  }

  function previewFor(m) {
    let body;
    if (m.type === 'superchat') {
      const sc = Superchats.get(m.superchatId);
      body = sc ? `${esc(sc.emoji)} ${esc(sc.title)}` : 'Superchat';
    } else if (m.type === 'post') body = '🔗 Shared a post';
    else if (m.type === 'image') body = '📷 Photo';
    else if (m.type === 'file') body = `📎 ${esc(m.name)}`;
    else body = esc(m.text);
    return m.from === 'me' ? 'You: ' + body : body;
  }

  function renderContactList(filter = '') {
    const q = filter.trim().toLowerCase();
    const contacts = Store.contacts().filter((c) =>
      c.name.toLowerCase().includes(q) || String(c.handle || '').toLowerCase().includes(q));

    contactListEl.innerHTML = '';
    if (!contacts.length) {
      contactListEl.innerHTML = `<li class="empty-search">No contacts match “${esc(filter)}”</li>`;
      return;
    }

    contacts.forEach((c) => {
      const s = rt(c.id);
      const last = lastMessage(c.id);
      const preview = s.typing ? 'typing…' : (last ? previewFor(last) : 'Say hello');
      const li = document.createElement('li');
      li.className = 'contact-row' + (c.id === activeId ? ' active' : '');
      li.innerHTML = `
        <a class="contact-avatar-link" href="${UI.profileUrl(c.id)}" aria-label="View ${esc(c.name)}'s profile">
          ${UI.userAvatar(c, { size: 48, status: true })}
        </a>
        <button class="contact" type="button" aria-label="Open chat with ${esc(c.name)}">
          <span class="contact-top">
            <span class="contact-name">${esc(c.name)}</span>
            <span class="contact-time">${last ? UI.clockTime(last.ts) : ''}</span>
          </span>
          <span class="contact-bottom">
            <span class="contact-preview${s.typing ? ' typing' : ''}">${preview}</span>
            ${s.unread > 0 ? `<span class="unread-badge">${s.unread}</span>` : ''}
          </span>
        </button>`;
      li.querySelector('.contact').addEventListener('click', () => openChat(c.id));
      contactListEl.appendChild(li);
    });
  }

  // ---------------------------------------------------------
  // Chat panel
  // ---------------------------------------------------------
  function openChat(id) {
    const c = Store.user(id);
    if (!c || Store.isMe(id)) return;
    activeId = id;
    rt(id).unread = 0;

    noSelection.style.display = 'none';
    chatPanel.style.display = 'flex';
    if (UI.isMobile()) appEl.classList.add('chat-active');

    chatProfileLink.href = UI.profileUrl(id);
    chatProfileLink.setAttribute('aria-label', `View ${c.name}'s profile`);
    chatAvatar.innerHTML = UI.userAvatar(c, { size: 40 });
    chatName.textContent = c.name;
    updateHeaderStatus(id);

    UI.setParams({ chat: id });
    renderMessages(id);
    renderContactList(searchInput.value);
    if (!UI.isMobile()) composerInput.focus();
  }

  function updateHeaderStatus(id) {
    if (activeId !== id) return;
    const c = Store.user(id);
    if (rt(id).typing) {
      chatStatus.textContent = 'typing…';
      chatStatus.className = 'chat-header-status typing';
    } else {
      chatStatus.textContent = c.status;
      chatStatus.className = 'chat-header-status' + (c.status === 'online' ? ' online' : '');
    }
  }

  function renderMessages(id) {
    const list = Store.conversation(id);
    messagesEl.innerHTML = '';
    if (list.length) {
      const divider = document.createElement('div');
      divider.className = 'day-divider';
      divider.textContent = 'Today';
      messagesEl.appendChild(divider);
    }
    list.forEach((m) => appendBubble(m, false));
    if (rt(id).typing) appendTypingBubble();
    scrollToBottom();
  }

  function appendBubble(m, animate) {
    const row = document.createElement('div');
    row.className = 'bubble-row ' + (m.from === 'me' ? 'sent' : 'received');
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const meta = `<span class="meta">${UI.clockTime(m.ts)}</span>`;

    if (m.type === 'superchat') {
      const sc = Superchats.get(m.superchatId);
      if (sc) {
        bubble.classList.add('sc-bubble');
        bubble.innerHTML = `
          ${sc.render({ size: 48, animated: false, decorative: true })}
          <span>
            <span class="g-title">${esc(sc.title)}</span>
            <span class="g-sub">${esc(sc.priceLabel())}</span>
            ${meta}
          </span>`;
      } else {
        bubble.innerHTML = `<em>This superchat is no longer available.</em>${meta}`;
      }
    } else if (m.type === 'post') {
      const post = Store.post(m.postId);
      const sc = post && Store.superchatOf(post);
      if (post && sc) {
        const owner = Store.user(post.ownerId);
        bubble.classList.add('post-bubble');
        bubble.innerHTML = `
          <a class="post-card" href="${UI.postUrl(post.id)}" aria-label="Open shared post: ${esc(sc.fullName)}">
            ${sc.render({ size: 48, animated: false, decorative: true })}
            <span>
              <span class="g-title">${esc(sc.title)}</span>
              <span class="g-sub">Shared post · @${esc(owner.handle)}</span>
              <span class="g-sub">${post.forSale ? esc(UI.money(Store.priceOf(post))) : 'Not for sale'}</span>
            </span>
          </a>${meta}`;
      } else {
        bubble.innerHTML = `<em>This post is no longer available.</em>${meta}`;
      }
    } else if (m.type === 'image') {
      if (m.src) {
        bubble.classList.add('media-bubble');
        const img = document.createElement('img');
        img.src = m.src;
        img.alt = m.name || 'Photo';
        img.addEventListener('load', scrollToBottom);
        bubble.appendChild(img);
        const metaEl = document.createElement('span');
        metaEl.className = 'meta';
        metaEl.textContent = UI.clockTime(m.ts);
        bubble.appendChild(metaEl);
      } else {
        bubble.innerHTML = `📷 ${esc(m.name || 'Photo')} <em>(too large to keep after reload)</em>${meta}`;
      }
    } else if (m.type === 'file') {
      bubble.innerHTML = `
        <span class="file-chip">
          <span class="f-ico" aria-hidden="true">📄</span>
          <span>
            <span class="f-name">${esc(m.name)}</span><br>
            <span class="f-size">${esc(m.size)}</span>
          </span>
        </span>${meta}`;
    } else {
      bubble.innerHTML = `${esc(m.text)}${meta}`;
    }

    row.appendChild(bubble);
    messagesEl.appendChild(row);
    if (animate) scrollToBottom();
  }

  function appendTypingBubble() {
    const row = document.createElement('div');
    row.className = 'bubble-row received';
    row.id = 'typingRow';
    row.innerHTML = '<div class="bubble typing-bubble"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(row);
  }

  function removeTypingBubble() {
    const el = $('typingRow');
    if (el) el.remove();
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // ---------------------------------------------------------
  // Sending + simulated replies
  // ---------------------------------------------------------
  function send(message) {
    if (!activeId) return;
    Store.addMessage(activeId, message);
    appendBubble(message, true);
    renderContactList(searchInput.value);
  }

  function sendMessage() {
    const text = composerInput.value.trim();
    if (!text || !activeId) return;
    send({ from: 'me', text, ts: Date.now() });
    composerInput.value = '';
    autoResize();
    sendBtn.disabled = true;
    queueReply(activeId);
  }

  function queueReply(id) {
    const s = rt(id);
    const contact = Store.user(id);
    const replies = (contact && contact.replies) || [];
    if (!replies.length) return;
    clearTimeout(s.replyTimer);

    s.replyTimer = setTimeout(() => {
      s.typing = true;
      if (activeId === id) { appendTypingBubble(); scrollToBottom(); updateHeaderStatus(id); }
      renderContactList(searchInput.value);

      s.replyTimer = setTimeout(() => {
        const msg = { from: 'them', text: replies[Math.floor(Math.random() * replies.length)], ts: Date.now() };
        s.typing = false;
        Store.addMessage(id, msg);
        if (activeId === id) {
          removeTypingBubble();
          appendBubble(msg, true);
          updateHeaderStatus(id);
        } else {
          s.unread += 1;
        }
        renderContactList(searchInput.value);
      }, 1400 + Math.random() * 1200);
    }, 500 + Math.random() * 500);
  }

  // ---------------------------------------------------------
  // Composer
  // ---------------------------------------------------------
  function autoResize() {
    composerInput.style.height = 'auto';
    composerInput.style.height = Math.min(composerInput.scrollHeight, 120) + 'px';
  }

  composerInput.addEventListener('input', () => {
    sendBtn.disabled = composerInput.value.trim().length === 0;
    autoResize();
  });
  composerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  sendBtn.addEventListener('click', sendMessage);

  // ---------------------------------------------------------
  // Plus tray
  // ---------------------------------------------------------
  let trayOpen = false;
  function setTray(open) {
    trayOpen = open;
    attachTray.classList.toggle('open', open);
    plusBtn.classList.toggle('open', open);
    plusBtn.setAttribute('aria-expanded', String(open));
  }
  plusBtn.addEventListener('click', (e) => { e.stopPropagation(); setTray(!trayOpen); });
  document.addEventListener('click', (e) => {
    if (trayOpen && !attachTray.contains(e.target) && !plusBtn.contains(e.target)) setTray(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && trayOpen) setTray(false);
  });

  // ---------------------------------------------------------
  // Superchat picker (built from the catalog)
  // ---------------------------------------------------------
  function openPicker() {
    const items = Superchats.all().map((sc) => `
      <button class="sc-pick" type="button" data-sc="${esc(sc.id)}"
              aria-label="Send the ${esc(sc.fullName)} superchat, ${esc(sc.priceLabel())}">
        ${sc.render({ size: 60, seed: 'picker', decorative: true })}
        <span class="sc-pick-name">${esc(sc.animal)}</span>
        <span class="sc-pick-price">${esc(sc.priceLabel())}</span>
      </button>`).join('');

    const modal = UI.openModal({
      title: 'Send a superchat',
      className: 'modal--picker',
      returnFocus: plusBtn,
      body: `<p class="modal-sub">Each superchat sends a different amount.</p><div class="sc-pick-grid">${items}</div>`,
    });
    modal.body.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sc]');
      if (!btn) return;
      modal.close();
      sendSuperchat(Superchats.get(btn.dataset.sc));
    });
  }

  superchatBtn.addEventListener('click', () => { setTray(false); openPicker(); });

  function sendSuperchat(sc) {
    if (!activeId || !sc) return;
    const contact = Store.user(activeId);
    send({ from: 'me', type: 'superchat', superchatId: sc.id, ts: Date.now() });
    const r = plusBtn.getBoundingClientRect();
    FX.summon(sc, r.left + r.width / 2, r.top, {
      title: sc.animal,
      line: `${sc.priceLabel()} sent`,
      person: `To ${contact.name}`,
    });
    queueReply(activeId);
  }

  // ---------------------------------------------------------
  // Attachments
  // ---------------------------------------------------------
  attachBtn.addEventListener('click', () => { setTray(false); fileInput.click(); });

  function formatBytes(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }

  fileInput.addEventListener('change', () => {
    if (!activeId) return;
    const files = Array.from(fileInput.files || []);
    if (!files.length) return;
    const chatId = activeId;
    let pendingImages = 0;

    files.forEach((f) => {
      if (f.type.startsWith('image/')) {
        pendingImages++;
        const reader = new FileReader();
        reader.onload = () => {
          const msg = { from: 'me', type: 'image', src: reader.result, name: f.name, ts: Date.now() };
          Store.addMessage(chatId, msg);
          if (activeId === chatId) appendBubble(msg, true);
          renderContactList(searchInput.value);
          if (--pendingImages === 0) queueReply(chatId);
        };
        reader.readAsDataURL(f);
      } else {
        send({ from: 'me', type: 'file', name: f.name, size: formatBytes(f.size), ts: Date.now() });
      }
    });

    if (pendingImages === 0) queueReply(chatId);
    fileInput.value = '';
  });

  // ---------------------------------------------------------
  // Navigation, resize, sync
  // ---------------------------------------------------------
  backBtn.addEventListener('click', () => {
    appEl.classList.remove('chat-active');
    UI.setParams({ chat: null });
  });

  searchInput.addEventListener('input', () => renderContactList(searchInput.value));

  window.addEventListener('resize', () => {
    if (!UI.isMobile()) appEl.classList.remove('chat-active');
    else if (activeId && chatPanel.style.display !== 'none') appEl.classList.add('chat-active');
  });

  Store.onChange((d) => {
    if (d.source === 'remote' || d.type === 'reset') {
      renderMeLink();
      renderContactList(searchInput.value);
      if (activeId) renderMessages(activeId);
    } else if (d.type === 'profile') {
      renderMeLink();
    }
  });

  // ---- boot ----
  renderMeLink();
  renderContactList();
  const target = UI.param('chat');
  if (target && Store.user(target) && !Store.isMe(target)) {
    openChat(target);
  } else if (!UI.isMobile()) {
    noSelection.style.display = 'flex';
  }
})();
