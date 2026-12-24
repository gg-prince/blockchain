/*
 * Marketplace (home): an Instagram-style feed of every superchat that
 * anyone has listed for sale. Listings are posts with "forSale": true
 * (see data/posts.js). Post cards come from js/core/posts.js.
 */
(() => {
  'use strict';

  const { UI, Store, Posts } = window.Texter;

  const topbar = document.getElementById('topbar');
  const feed = document.getElementById('feed');
  const count = document.getElementById('marketCount');
  const search = document.getElementById('marketSearch');
  const sort = document.getElementById('marketSort');

  const SORTS = {
    newest: (a, b) => (b.listedAt || b.ts) - (a.listedAt || a.ts),
    'price-low': (a, b) => Store.priceOf(a) - Store.priceOf(b),
    'price-high': (a, b) => Store.priceOf(b) - Store.priceOf(a),
  };

  function matches(post, q) {
    if (!q) return true;
    const sc = Store.superchatOf(post);
    const seller = Store.user(post.ownerId);
    return [sc.animal, seller.name, seller.handle, post.caption]
      .some((v) => String(v || '').toLowerCase().includes(q));
  }

  function render() {
    UI.renderTopbar(topbar, { current: 'market' });
    const q = search.value.trim().toLowerCase();
    const all = Store.listings();
    const list = all.filter((p) => matches(p, q)).sort(SORTS[sort.value] || SORTS.newest);
    const sellers = new Set(all.map((p) => p.ownerId)).size;

    count.textContent = q
      ? `${list.length} of ${all.length} posts match “${search.value.trim()}”`
      : `${all.length} ${all.length === 1 ? 'superchat' : 'superchats'} from ${sellers} ${sellers === 1 ? 'seller' : 'sellers'}`;

    if (!all.length) {
      feed.innerHTML = `<div class="empty-state"><p class="empty-title">Nothing for sale yet</p><p>Be the first to list a superchat.</p><a class="btn btn-buy" href="${UI.profileUrl(Store.meId)}">Open your profile</a></div>`;
      return;
    }
    if (!list.length) {
      feed.innerHTML = '<div class="empty-state"><p class="empty-title">No posts match</p><p>Try an animal or a seller\'s name.</p></div>';
      return;
    }
    feed.innerHTML = list.map((p) => Posts.html(p, 'feed')).join('');
  }

  Posts.init({
    inFeed: (post) => post.forSale,
    onOwnershipChange: render,
    onListingChange: render,
  });

  search.addEventListener('input', () => {
    UI.setParams({ q: search.value.trim() || null });
    render();
  });
  sort.addEventListener('change', () => {
    UI.setParams({ sort: sort.value === 'newest' ? null : sort.value });
    render();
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
      UI.renderTopbar(topbar, { current: 'market' });
    }
  });

  // ---- boot ----
  search.value = UI.param('q') || '';
  if (SORTS[UI.param('sort')]) sort.value = UI.param('sort');
  render();
  const startPost = UI.param('post');
  if (startPost) Posts.openModal(startPost);
})();
