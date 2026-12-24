/*
 * Store: the single source of truth for users, posts and chats.
 *
 * On load it reads the seed data from /data/*.js and layers any changes
 * saved in this browser (localStorage) on top, matched by id:
 *   - new items added to the data files appear automatically
 *   - items you changed in the app keep your changes
 *   - "Reset demo data" throws away saved changes and reloads the files
 *
 * Every page talks to the data through these methods, never directly.
 */
(function () {
  'use strict';

  const T = window.Texter;
  const D = window.TEXTER_DATA || {};
  const cfg = D.config || {};
  const KEY = cfg.storageKey || 'texter:state:v1';
  const ME = cfg.currentUserId || 'me';
  const MAX_PRICE = Number(cfg.maxPrice) || 1000000;
  const HANDLE_RE = /^[a-z0-9._]{3,24}$/;
  const HEX_RE = /^#[0-9a-f]{6}$/i;
  const MAX_SAVED_IMAGE = 400000; // characters of data URL kept per chat photo

  const bootTime = Date.now();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  // Seed items use "minutesAgo"; the store works with real timestamps.
  function stamp(item) {
    const c = clone(item);
    if (typeof c.ts !== 'number') c.ts = bootTime - (Number(c.minutesAgo) || 0) * 60000;
    delete c.minutesAgo;
    return c;
  }

  function normalizePost(p) {
    const s = stamp(p);
    s.caption = s.caption || '';
    s.comments = (s.comments || []).map(stamp);
    s.likes = Number(s.likes) || 0;
    s.likedByMe = Boolean(s.likedByMe);
    s.forSale = Boolean(s.forSale);
    s.price = s.price == null ? null : Number(s.price);
    return s;
  }

  function seed() {
    const conversations = {};
    Object.entries(D.conversations || {}).forEach(([id, msgs]) => {
      conversations[id] = (msgs || []).map(stamp);
    });
    return {
      users: (D.users || []).map(clone),
      posts: (D.posts || []).map(normalizePost),
      conversations,
      purchases: [],
    };
  }

  function mergeById(seedList, savedList) {
    const map = new Map(seedList.map((x) => [x.id, x]));
    (savedList || []).forEach((x) => map.set(x.id, Object.assign({}, map.get(x.id) || {}, x)));
    return Array.from(map.values());
  }

  function readSaved() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn('[Texter] Saved data could not be read, starting fresh.', err);
      return null;
    }
  }

  function load() {
    const base = seed();
    const saved = readSaved();
    if (!saved) return base;
    return {
      users: mergeById(base.users, saved.users),
      posts: mergeById(base.posts, saved.posts),
      conversations: Object.assign({}, base.conversations, saved.conversations || {}),
      purchases: saved.purchases || [],
    };
  }

  function serialize(st) {
    const copy = clone(st);
    Object.values(copy.conversations).forEach((list) => {
      list.forEach((m) => {
        if (m.type === 'image' && m.src && m.src.length > MAX_SAVED_IMAGE) {
          m.src = null;
          m.dropped = true;
        }
      });
    });
    return JSON.stringify(copy);
  }

  function checkIntegrity(st) {
    st.posts.forEach((p) => {
      if (!T.Superchats.has(p.superchatId)) console.warn(`[Texter] Post "${p.id}" uses unknown superchat "${p.superchatId}" and is hidden.`);
      if (!st.users.some((u) => u.id === p.ownerId)) console.warn(`[Texter] Post "${p.id}" has unknown owner "${p.ownerId}" and is hidden.`);
    });
    if (!st.users.some((u) => u.id === ME)) console.error(`[Texter] No user matches currentUserId "${ME}" in data/users.js.`);
  }

  let state = load();
  checkIntegrity(state);

  const listeners = new Set();
  function emit(detail) {
    listeners.forEach((fn) => {
      try { fn(detail); } catch (err) { console.error(err); }
    });
  }

  let saveWarned = false;
  function save(type) {
    try {
      localStorage.setItem(KEY, serialize(state));
    } catch (err) {
      console.warn('[Texter] Could not save changes.', err);
      if (!saveWarned && T.UI) {
        saveWarned = true;
        T.UI.toast('This browser blocked saving. Changes will reset when you reload.');
      }
    }
    emit({ source: 'local', type: type || 'update' });
  }

  // Keep open tabs/pages in sync with each other.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) {
      state = load();
      emit({ source: 'remote', type: 'sync' });
    }
  });

  function validPrice(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 1) return { ok: false, error: 'Enter a price of at least 1.' };
    if (!Number.isInteger(n)) return { ok: false, error: 'Use a whole number, without cents.' };
    if (n > MAX_PRICE) return { ok: false, error: `Keep the price under ${T.UI.money(MAX_PRICE)}.` };
    return { ok: true, value: n };
  }

  const Store = {
    meId: ME,

    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    // ---------------- users ----------------
    user(id) {
      return state.users.find((u) => u.id === id) || null;
    },
    me() {
      return this.user(ME);
    },
    isMe(id) {
      return id === ME;
    },
    users() {
      return state.users;
    },
    contacts() {
      return state.users.filter((u) => u.id !== ME);
    },

    // The three numbers on a profile.
    //   connections  friends: people they follow who follow them back
    //   connects     people who follow them
    //   connected    people they follow
    // Your own numbers come from the people in this demo; everyone else's
    // use their saved "friends" count, plus you when you follow each other.
    stats(userId) {
      const u = this.user(userId);
      if (!u) return null;
      const others = state.users.filter((x) => x.id !== ME);
      let connections;
      let followers = Number(u.followers) || 0;
      if (userId === ME) {
        connections = others.filter((x) => x.followedByMe && x.followsMe).length;
        followers = Math.max(followers, others.filter((x) => x.followsMe).length);
      } else {
        connections = (Number(u.friends) || 0) + (u.followedByMe && u.followsMe ? 1 : 0);
      }
      const following = Number(u.following) || 0;
      // you can't have more friends than people you follow or who follow you
      return {
        connections,
        connects: Math.max(followers, connections),
        connected: Math.max(following, connections),
      };
    },

    toggleFollow(userId) {
      const u = this.user(userId);
      const me = this.me();
      if (!u || u.id === ME) return false;
      u.followedByMe = !u.followedByMe;
      u.followers = Math.max(0, (u.followers || 0) + (u.followedByMe ? 1 : -1));
      me.following = Math.max(0, (me.following || 0) + (u.followedByMe ? 1 : -1));
      save('follow');
      return u.followedByMe;
    },

    validateProfile(fields) {
      const errors = {};
      const name = String(fields.name || '').trim();
      if (!name) errors.name = 'Enter a name.';
      else if (name.length > 40) errors.name = 'Use 40 characters or fewer.';

      const handle = String(fields.handle || '').trim().replace(/^@/, '').toLowerCase();
      if (!HANDLE_RE.test(handle)) errors.handle = 'Use 3–24 lowercase letters, numbers, dots or underscores.';
      else if (state.users.some((u) => u.id !== ME && String(u.handle).toLowerCase() === handle)) errors.handle = 'That username is taken.';

      const bio = String(fields.bio || '').trim();
      if (bio.length > 150) errors.bio = 'Keep your bio to 150 characters.';

      const color = fields.color || this.me().color;
      if (!HEX_RE.test(color)) errors.color = 'Pick one of the colors.';

      return { errors, clean: { name, handle, bio, color, avatar: fields.avatar || null } };
    },

    updateProfile(fields) {
      const { errors, clean } = this.validateProfile(fields);
      if (Object.keys(errors).length) return { ok: false, errors };
      Object.assign(this.me(), clean);
      save('profile');
      return { ok: true };
    },

    // ---------------- posts ----------------
    superchatOf(post) {
      return T.Superchats.get(post.superchatId);
    },
    posts() {
      return state.posts.filter((p) => T.Superchats.has(p.superchatId) && this.user(p.ownerId));
    },
    post(id) {
      return this.posts().find((p) => p.id === id) || null;
    },
    postsBy(userId) {
      return this.posts().filter((p) => p.ownerId === userId).sort((a, b) => b.ts - a.ts);
    },
    listings() {
      return this.posts().filter((p) => p.forSale);
    },
    priceOf(post) {
      return post.price != null ? post.price : this.superchatOf(post).price;
    },
    canBuy(post) {
      if (!post || post.ownerId === ME) return false;
      return post.forSale || cfg.buyUnlistedPosts !== false;
    },

    toggleLike(postId) {
      const p = this.post(postId);
      if (!p) return false;
      p.likedByMe = !p.likedByMe;
      save('like');
      return p.likedByMe;
    },
    likeCount(post) {
      return post.likes + (post.likedByMe ? 1 : 0);
    },

    addComment(postId, text) {
      const p = this.post(postId);
      const clean = String(text || '').trim().slice(0, 500);
      if (!p || !clean) return null;
      const comment = { id: uid('c'), userId: ME, text: clean, ts: Date.now() };
      p.comments.push(comment);
      save('comment');
      return comment;
    },

    validatePrice: validPrice,

    listForSale(postId, price) {
      const p = this.post(postId);
      if (!p || p.ownerId !== ME) return { ok: false, error: 'You can only list your own superchats.' };
      const check = validPrice(price);
      if (!check.ok) return check;
      p.forSale = true;
      p.price = check.value;
      p.listedAt = Date.now();
      save('listing');
      return { ok: true, post: p };
    },

    unlist(postId) {
      const p = this.post(postId);
      if (!p || p.ownerId !== ME) return false;
      p.forSale = false;
      p.price = null;
      delete p.listedAt;
      save('listing');
      return true;
    },

    purchase(postId) {
      const post = this.post(postId);
      if (!post) return { ok: false, error: 'This superchat is no longer available.' };
      if (post.ownerId === ME) return { ok: false, error: 'You already own this superchat.' };
      if (!this.canBuy(post)) return { ok: false, error: 'This superchat is not for sale.' };
      const me = this.me();
      const seller = this.user(post.ownerId);
      const price = this.priceOf(post);
      if (me.wallet < price) return { ok: false, error: `You need ${T.UI.money(price - me.wallet)} more to buy this superchat.` };

      me.wallet -= price;
      seller.wallet = (seller.wallet || 0) + price;
      state.purchases.push({ id: uid('buy'), postId, superchatId: post.superchatId, sellerId: seller.id, buyerId: ME, price, ts: Date.now() });

      // The superchat becomes a fresh post on your profile.
      Object.assign(post, {
        ownerId: ME,
        acquiredFrom: seller.id,
        caption: '',
        forSale: false,
        price: null,
        likes: 0,
        likedByMe: false,
        comments: [],
        ts: Date.now(),
      });
      delete post.listedAt;

      save('purchase');
      return { ok: true, post, price, seller };
    },

    purchases() {
      return state.purchases.slice();
    },

    // What you own: every superchat post you hold, listed or not.
    // value = what each is worth today (asking price if listed, else standard price).
    portfolio(userId = ME) {
      const owned = this.postsBy(userId);
      return {
        count: owned.length,
        value: owned.reduce((sum, p) => sum + this.priceOf(p), 0),
      };
    },

    // Money movements for the logged-in user, newest first.
    transactions(limit = 20) {
      return state.purchases
        .filter((t) => (t.buyerId || ME) === ME || t.sellerId === ME)
        .map((t) => ({
          id: t.id,
          kind: t.sellerId === ME ? 'sell' : 'buy',
          superchatId: t.superchatId,
          otherId: t.sellerId === ME ? (t.buyerId || ME) : t.sellerId,
          price: t.price,
          ts: t.ts,
        }))
        .filter((t) => T.Superchats.has(t.superchatId))
        .sort((a, b) => b.ts - a.ts)
        .slice(0, limit);
    },

    // ---------------- chats ----------------
    conversation(userId) {
      if (!state.conversations[userId]) state.conversations[userId] = [];
      return state.conversations[userId];
    },
    addMessage(userId, message) {
      this.conversation(userId).push(message);
      save('message');
    },

    // People you talk to: contacts with at least one message, latest chat first.
    chatPartners() {
      const lastTs = (u) => {
        const list = state.conversations[u.id] || [];
        return list.length ? list[list.length - 1].ts : 0;
      };
      return this.contacts()
        .filter((u) => (state.conversations[u.id] || []).length > 0)
        .sort((a, b) => lastTs(b) - lastTs(a));
    },

    // Send a post to someone's chat. It shows up there as a post card.
    sharePost(userId, postId) {
      if (!this.user(userId) || userId === ME || !this.post(postId)) return false;
      this.addMessage(userId, { from: 'me', type: 'post', postId, ts: Date.now() });
      return true;
    },

    // ---------------- maintenance ----------------
    reset() {
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      state = seed();
      emit({ source: 'local', type: 'reset' });
    },
  };

  T.Store = Store;
})();
