/*
 * Profile page: profile.html?user=<id>[&post=<postId>]
 * A profile is a shop: it shows the superchats that person has listed
 * for sale. Leave out ?user to see your own profile.
 */
(() => {
  'use strict';

  const { UI, Store, Commerce, Posts } = window.Texter;
  const esc = UI.esc;
  const ICON = UI.ICONS;

  const root = document.getElementById('profile');
  const topbar = document.getElementById('topbar');
  const requestedId = UI.param('user') || Store.meId;
  const userId = Store.user(requestedId) ? requestedId : null;

  // ---------------------------------------------------------
  // Header
  // ---------------------------------------------------------
  function headerHTML(user) {
    const mine = Store.isMe(user.id);
    const stats = Store.stats(user.id);
    const actions = mine
      ? `<button type="button" class="btn btn-secondary" data-action="edit-profile">Edit profile</button>
         <button type="button" class="btn btn-buy" data-action="sell">List a superchat</button>`
      : `<button type="button" class="btn ${user.followedByMe ? 'btn-secondary' : 'btn-primary'}" data-action="follow" aria-pressed="${user.followedByMe}">${user.followedByMe ? 'Connected' : 'Publish'}</button>
         <a class="btn btn-secondary" href="${UI.chatUrl(user.id)}">Message</a>`;

    return `
      <section class="profile-head" aria-label="Profile">
        <div class="ph-avatar">${UI.userAvatar(user, { size: 'var(--ph-avatar)' })}</div>
        <h1 class="ph-handle">${esc(user.handle)}</h1>
        <div class="ph-actions">${actions}</div>
        <ul class="ph-stats">
          <li><strong>${UI.compact(stats.connections)}</strong> ${stats.connections === 1 ? 'connection' : 'connections'}</li>
          <li><strong>${UI.compact(stats.connects)}</strong> connects</li>
          <li><strong>${UI.compact(stats.connected)}</strong> connected</li>
        </ul>
        <div class="ph-bio">
          <p class="ph-name">${esc(user.name)}</p>
          ${user.bio ? `<p>${esc(user.bio)}</p>` : ''}
        </div>
        ${mine ? `<p class="ph-wallet">Wallet balance <strong>${UI.money(user.wallet)}</strong></p>` : ''}
      </section>`;
  }

  // The shop: every superchat this person has listed for sale.
  function shopPosts(id) {
    return Store.postsBy(id).filter((p) => p.forSale);
  }

  function shopHeadingHTML(user) {
    return `
      <div class="profile-tabs">
        <h2 class="profile-tab" id="shopHeading">${ICON.tag}<span>Shop (${shopPosts(user.id).length})</span></h2>
      </div>`;
  }

  // ---------------------------------------------------------
  // Shop grid
  // ---------------------------------------------------------
  function tileHTML(post) {
    const sc = Store.superchatOf(post);
    return `
      <button type="button" class="grid-tile night-sky tinted" style="${sc.styleVars()}" data-action="open-post" data-post="${esc(post.id)}"
              aria-label="Open post: ${esc(sc.fullName)}, for sale at ${esc(UI.money(Store.priceOf(post)))}">
        ${sc.render({ size: '66cqi', seed: post.id, decorative: true })}
        <span class="price-pill tile-price">${UI.money(Store.priceOf(post))}</span>
        <span class="tile-meta" aria-hidden="true">
          <span>♥ ${UI.compact(Store.likeCount(post))}</span>
          <span>💬 ${post.comments.length}</span>
        </span>
      </button>`;
  }

  function emptyHTML(user) {
    return Store.isMe(user.id)
      ? `<div class="empty-state"><p class="empty-title">Nothing listed yet</p><p>List one of your superchats and it shows up here and in the Marketplace.</p><button type="button" class="btn btn-buy" data-cmd="sell">List a superchat</button></div>`
      : `<div class="empty-state"><p class="empty-title">Nothing for sale</p><p>@${esc(user.handle)} hasn't listed any superchats.</p></div>`;
  }

  function contentHTML(user) {
    const posts = shopPosts(user.id);
    if (!posts.length) return emptyHTML(user);
    return `<div class="post-grid">${posts.map(tileHTML).join('')}</div>`;
  }

  // ---------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------
  function render() {
    UI.renderTopbar(topbar, { current: 'profile' });
    const user = userId && Store.user(userId);
    if (!user) {
      document.title = 'Profile not found — Texter';
      root.innerHTML = `
        <div class="empty-state">
          <p class="empty-title">Profile not found</p>
          <p>No user has the id “${esc(requestedId)}”. Check the link, or go back to the Marketplace.</p>
          <a class="btn btn-primary" href="index.html">Open Marketplace</a>
        </div>`;
      return;
    }
    document.title = `${user.name} (@${user.handle}) — Texter`;
    root.innerHTML = `${headerHTML(user)}${shopHeadingHTML(user)}<div class="profile-content" id="profileContent" aria-labelledby="shopHeading">${contentHTML(user)}</div>`;
  }

  function renderContent() {
    const user = Store.user(userId);
    const el = document.getElementById('profileContent');
    if (!user || !el) return;
    el.innerHTML = contentHTML(user);
  }

  function refreshHeaderAndShop() {
    const user = Store.user(userId);
    if (!user) return;
    const head = root.querySelector('.profile-head');
    const heading = root.querySelector('.profile-tabs');
    if (head) head.outerHTML = headerHTML(user);
    if (heading) heading.outerHTML = shopHeadingHTML(user);
    renderContent();
    UI.renderTopbar(topbar, { current: 'profile' });
  }

  // ---------------------------------------------------------
  // Events. Likes, comments, buying and sharing live in Posts.
  // ---------------------------------------------------------
  Posts.init({
    // after a purchase the superchat leaves this shop: redraw everything
    onOwnershipChange: render,
    onListingChange: refreshHeaderAndShop,
  });

  root.addEventListener('click', (e) => {
    const cmd = e.target.closest('[data-action], [data-cmd]');
    if (!cmd || !root.contains(cmd)) return;
    const action = cmd.dataset.action || cmd.dataset.cmd;

    switch (action) {
      case 'edit-profile':
        Commerce.editProfile({ onSaved: render });
        break;
      case 'sell':
        Commerce.sell({ onDone: refreshHeaderAndShop });
        break;
      case 'follow': {
        const now = Store.toggleFollow(userId);
        render();
        UI.toast(now ? `Connected with @${Store.user(userId).handle}` : `Disconnected from @${Store.user(userId).handle}`);
        break;
      }
      default:
        break;
    }
  });

  Store.onChange((d) => {
    if (d.source === 'remote') {
      render();
      const open = Posts.modalPostId();
      if (open) {
        if (Store.post(open)) Posts.rerender(open);
        else Posts.closeModal();
      }
    } else {
      UI.renderTopbar(topbar, { current: 'profile' });
    }
  });

  // ---- boot ----
  render();
  const startPost = UI.param('post');
  if (startPost && userId) Posts.openModal(startPost);
})();
