/*
 * Posts: the Instagram-style post card used by the Marketplace feed and
 * by the post dialog on profile pages.
 *
 *   Posts.html(post, context)   markup for one post ("feed" or "modal")
 *   Posts.openModal(postId)     open a post in a dialog
 *   Posts.share(postId)         searchable list of the people you talk to
 *   Posts.init(hooks)           wire up likes, comments, buy, list, share
 *
 * Page hooks (all optional):
 *   inFeed(post)               false removes the post's feed card (default: keep)
 *   onOwnershipChange(result)  after a purchase
 *   onListingChange(postId)    after listing, re-pricing or unlisting
 */
(function () {
  'use strict';

  const T = window.Texter;
  const { UI, Store } = T;
  const esc = UI.esc;
  const ICON = UI.ICONS;

  let hooks = {};
  let modal = null;
  let modalPostId = null;

  // ---------------------------------------------------------
  // Markup
  // ---------------------------------------------------------
  function buyAreaHTML(post) {
    const price = Store.priceOf(post);
    if (Store.isMe(post.ownerId)) {
      return post.forSale
        ? `<p class="owner-note">Listed for <strong>${UI.money(price)}</strong></p>
           <div class="owner-actions">
             <button type="button" class="btn btn-secondary btn-sm" data-action="edit-listing">Edit price</button>
             <button type="button" class="btn btn-secondary btn-sm" data-action="unlist">Remove listing</button>
           </div>`
        : `<button type="button" class="btn btn-outline btn-wide" data-action="list">List for sale</button>`;
    }
    if (!Store.canBuy(post)) return `<button type="button" class="btn btn-buy btn-wide" disabled>Not for sale</button>`;
    return `<button type="button" class="btn btn-buy btn-wide" data-action="buy">Buy for ${UI.money(price)}</button>`;
  }

  function commentHTML(c) {
    const author = Store.user(c.userId) || { id: '', handle: 'unknown' };
    return `
      <li class="comment">
        <a href="${UI.profileUrl(author.id)}">${esc(author.handle)}</a>
        <span>${esc(c.text)}</span>
        <time datetime="${new Date(c.ts).toISOString()}">${UI.timeAgo(c.ts)}</time>
      </li>`;
  }

  function html(post, context) {
    const sc = Store.superchatOf(post);
    const owner = Store.user(post.ownerId);
    const liked = post.likedByMe;
    const likes = Store.likeCount(post);
    const from = post.acquiredFrom ? Store.user(post.acquiredFrom) : null;
    const comments = context === 'feed' ? post.comments.slice(-2) : post.comments;
    const hidden = post.comments.length - comments.length;
    const inputId = `comment-${context}-${post.id}`;

    return `
      <article class="post post--${context}" data-post="${esc(post.id)}" data-context="${context}">
        <header class="post-head">
          <a href="${UI.profileUrl(owner.id)}" class="post-owner">
            ${UI.userAvatar(owner, { size: 34 })}
            <span><strong>${esc(owner.handle)}</strong></span>
          </a>
        </header>

        <div class="post-media-col">
          <div class="post-media night-sky tinted" style="${sc.styleVars()}" data-action="media">
            ${sc.render({ size: '64cqi', seed: post.id })}
            ${post.forSale ? '<span class="sale-flag">For sale</span>' : ''}
            <span class="heart-burst" aria-hidden="true">${ICON.heartFill}</span>
          </div>
          <div class="post-buy">${buyAreaHTML(post)}</div>
        </div>

        <div class="post-body">
          <div class="post-actions">
            <button type="button" class="act-btn${liked ? ' liked' : ''}" data-action="like" aria-pressed="${liked}" aria-label="${liked ? 'Unlike' : 'Like'}">${liked ? ICON.heartFill : ICON.heart}</button>
            <button type="button" class="act-btn" data-action="comment" aria-label="Comment">${ICON.comment}</button>
            <button type="button" class="act-btn" data-action="share" aria-label="Share post">${ICON.share}</button>
          </div>
          <p class="post-likes">${likes.toLocaleString()} ${likes === 1 ? 'like' : 'likes'}</p>
          <div class="post-thread">
            ${post.caption ? `<p class="post-caption"><a href="${UI.profileUrl(owner.id)}">${esc(owner.handle)}</a> ${esc(post.caption)}</p>` : ''}
            ${from ? `<p class="post-provenance">Bought from <a href="${UI.profileUrl(from.id)}">@${esc(from.handle)}</a></p>` : ''}
            ${hidden > 0 ? `<button type="button" class="link-btn view-all" data-action="view-comments">View all ${post.comments.length} comments</button>` : ''}
            <ul class="post-comments">${comments.map(commentHTML).join('')}</ul>
            ${context === 'modal' && !post.caption && !post.comments.length ? '<p class="thread-empty">No comments yet. Start the conversation.</p>' : ''}
          </div>
          <p class="post-time"><time datetime="${new Date(post.ts).toISOString()}">${UI.timeAgoLong(post.ts)}</time></p>
          <form class="comment-form" data-post="${esc(post.id)}">
            <label class="sr-only" for="${inputId}">Add a comment</label>
            <input id="${inputId}" name="comment" type="text" maxlength="500" placeholder="Add a comment…" autocomplete="off">
            <button type="submit" disabled>Post</button>
          </form>
        </div>
      </article>`;
  }

  // ---------------------------------------------------------
  // Re-render every copy of one post (feed card and dialog) in place
  // ---------------------------------------------------------
  function rerender(postId) {
    const post = Store.post(postId);
    document.querySelectorAll(`article.post[data-post="${CSS.escape(postId)}"]`).forEach((article) => {
      const ctx = article.dataset.context;
      const thread = article.querySelector('.post-thread');
      const scroll = thread ? thread.scrollTop : 0;
      const gone = !post || (ctx === 'feed' && hooks.inFeed && !hooks.inFeed(post));
      if (gone) { article.remove(); return; }
      const holder = document.createElement('div');
      holder.innerHTML = html(post, ctx).trim();
      const fresh = holder.firstElementChild;
      article.replaceWith(fresh);
      const newThread = fresh.querySelector('.post-thread');
      if (newThread) newThread.scrollTop = scroll;
    });
  }

  // ---------------------------------------------------------
  // Post dialog
  // ---------------------------------------------------------
  function openModal(postId) {
    const post = Store.post(postId);
    if (!post) { UI.toast('That post is no longer available.'); UI.setParams({ post: null }); return; }
    if (modal) modal.close();
    const sc = Store.superchatOf(post);
    modalPostId = postId;
    modal = UI.openModal({
      title: sc.fullName,
      className: 'modal--post',
      body: html(post, 'modal'),
      onClose: () => {
        modal = null;
        modalPostId = null;
        UI.setParams({ post: null });
      },
    });
    UI.setParams({ post: postId });
  }

  function closeModal() {
    if (modal) modal.close();
  }

  // ---------------------------------------------------------
  // Share: a searchable list of the people you talk to
  // ---------------------------------------------------------
  function share(postId) {
    const post = Store.post(postId);
    if (!post) { UI.toast('That post is no longer available.'); return; }
    const sc = Store.superchatOf(post);
    const people = Store.chatPartners();

    const rows = people.map((u) => `
      <li class="share-row" data-user="${esc(u.id)}" data-search="${esc((u.name + ' ' + u.handle).toLowerCase())}">
        ${UI.userAvatar(u, { size: 42, status: true })}
        <span class="share-who"><strong>${esc(u.name)}</strong><small>@${esc(u.handle)}</small></span>
        <button type="button" class="btn btn-primary btn-sm" data-send="${esc(u.id)}" aria-label="Send to ${esc(u.name)}">Send</button>
      </li>`).join('');

    const m = UI.openModal({
      title: 'Share',
      className: 'modal--share',
      body: `
        <p class="modal-sub">Send the ${esc(sc.animal)} post to someone you talk to.</p>
        <label class="share-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <span class="sr-only">Search people</span>
          <input type="search" placeholder="Search people" autocomplete="off" ${people.length ? '' : 'disabled'}>
        </label>
        ${people.length
          ? `<ul class="share-list">${rows}</ul><p class="share-none" hidden></p>`
          : `<div class="empty-state share-empty"><p class="empty-title">No chats yet</p><p>Start a conversation and you can share posts with that person.</p><a class="btn btn-primary" href="messages.html">Open Messages</a></div>`}
        <div class="share-foot"><button type="button" class="link-btn" data-cmd="copy">Copy link instead</button></div>`,
    });

    const input = m.body.querySelector('input[type="search"]');
    const none = m.body.querySelector('.share-none');
    const items = Array.from(m.body.querySelectorAll('.share-row'));

    if (input) {
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        let shown = 0;
        items.forEach((li) => {
          const match = !q || li.dataset.search.includes(q);
          li.hidden = !match;
          if (match) shown++;
        });
        none.hidden = shown > 0;
        none.textContent = shown ? '' : `No one matches “${input.value.trim()}”.`;
      });
      if (!UI.isMobile()) setTimeout(() => input.focus({ preventScroll: true }), 80);
    }

    m.body.addEventListener('click', (e) => {
      const send = e.target.closest('[data-send]');
      if (send) {
        if (!Store.sharePost(send.dataset.send, postId)) { UI.toast('Could not send that post.'); return; }
        const who = Store.user(send.dataset.send);
        send.textContent = 'Sent';
        send.disabled = true;
        send.classList.remove('btn-primary');
        send.classList.add('btn-secondary');
        UI.toast(`Sent to ${who.name}`, { href: UI.chatUrl(who.id), action: 'Open chat' });
        return;
      }
      if (e.target.closest('[data-cmd="copy"]')) {
        const url = new URL(UI.postUrl(postId), location.href).href;
        UI.copyText(url)
          .then(() => UI.toast('Link copied'))
          .catch(() => UI.toast('Copy failed. Use the address bar to share this post.'));
      }
    });
  }

  // ---------------------------------------------------------
  // Events (delegated, so they also work for re-rendered cards)
  // ---------------------------------------------------------
  function heartBurst(article) {
    const burst = article.querySelector('.heart-burst');
    if (!burst) return;
    burst.classList.remove('play');
    void burst.offsetWidth;
    burst.classList.add('play');
  }

  function listingChanged(postId) {
    rerender(postId);
    if (hooks.onListingChange) hooks.onListingChange(postId);
  }

  function ownershipChanged(result) {
    closeModal();
    if (hooks.onOwnershipChange) hooks.onOwnershipChange(result);
  }

  function onClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const article = el.closest('article.post');
    const postId = el.dataset.post || (article && article.dataset.post);
    if (!postId) return;

    switch (action) {
      case 'open-post':
      case 'view-comments':
        openModal(postId);
        break;
      case 'like':
        Store.toggleLike(postId);
        rerender(postId);
        break;
      case 'comment': {
        const input = article && article.querySelector('.comment-form input');
        if (input) input.focus();
        break;
      }
      case 'share':
        share(postId);
        break;
      case 'buy':
        T.Commerce.buy(postId, { onDone: ownershipChanged });
        break;
      case 'list':
      case 'edit-listing':
        T.Commerce.editListing(postId, { onDone: () => listingChanged(postId) });
        break;
      case 'unlist':
        Store.unlist(postId);
        UI.toast('Listing removed');
        listingChanged(postId);
        break;
      default:
        break;
    }
  }

  // Double-click / double-tap the superchat to like it.
  function onDblClick(e) {
    const media = e.target.closest('[data-action="media"]');
    if (!media) return;
    const article = media.closest('article.post');
    const post = Store.post(article.dataset.post);
    if (!post) return;
    if (!post.likedByMe) {
      Store.toggleLike(post.id);
      rerender(post.id);
    }
    const fresh = document.querySelector(`article.post[data-post="${CSS.escape(post.id)}"][data-context="${article.dataset.context}"]`);
    if (fresh) heartBurst(fresh);
  }

  function onInput(e) {
    const form = e.target.closest('.comment-form');
    if (form) form.querySelector('button').disabled = !e.target.value.trim();
  }

  function onSubmit(e) {
    const form = e.target.closest('.comment-form');
    if (!form) return;
    e.preventDefault();
    const postId = form.dataset.post;
    const context = form.closest('article.post').dataset.context;
    if (!Store.addComment(postId, form.elements.comment.value)) return;
    rerender(postId);
    const fresh = document.querySelector(`article.post[data-post="${CSS.escape(postId)}"][data-context="${context}"]`);
    if (fresh) {
      const thread = fresh.querySelector('.post-thread');
      if (thread) thread.scrollTop = thread.scrollHeight;
      fresh.querySelector('.comment-form input').focus();
    }
  }

  let ready = false;
  function init(pageHooks = {}) {
    hooks = pageHooks;
    if (ready) return;
    ready = true;
    document.addEventListener('click', onClick);
    document.addEventListener('dblclick', onDblClick);
    document.addEventListener('input', onInput);
    document.addEventListener('submit', onSubmit);
  }

  T.Posts = {
    html,
    rerender,
    openModal,
    closeModal,
    share,
    init,
    modalPostId: () => modalPostId,
  };
})();
