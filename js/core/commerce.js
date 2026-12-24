/*
 * Flows shared by the marketplace and profile pages:
 *   buy()          confirm and complete a purchase
 *   editListing()  list one of your posts for sale, or change its price
 *   sell()         "Sell a superchat": pick one you own and list it
 *   editProfile()  edit name, username, bio, photo and color
 * Each flow takes an onDone callback so the page can refresh itself.
 */
(function () {
  'use strict';

  const T = window.Texter;
  const { UI, Store, FX } = T;
  const esc = UI.esc;
  const cfg = window.TEXTER_DATA.config || {};

  function pointFrom(el) {
    if (!el || !el.getBoundingClientRect) return { x: window.innerWidth / 2, y: window.innerHeight * 0.6 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top };
  }

  function priceField({ name = 'price', value = '', label = 'Price' } = {}) {
    return `
      <label class="field">
        <span class="field-label">${esc(label)}</span>
        <span class="input-prefix">
          <span aria-hidden="true">${esc(UI.currencySymbol)}</span>
          <input name="${name}" type="number" inputmode="numeric" min="1" step="1" max="${Number(cfg.maxPrice) || 1000000}" value="${esc(value)}" required>
        </span>
      </label>`;
  }

  // ---------------------------------------------------------
  // Buy
  // ---------------------------------------------------------
  function buy(postId, { onDone } = {}) {
    const post = Store.post(postId);
    if (!post) return UI.toast('This superchat is no longer available.');
    if (!Store.canBuy(post)) return UI.toast('This superchat is not for sale.');

    const sc = Store.superchatOf(post);
    const seller = Store.user(post.ownerId);
    const me = Store.me();
    const price = Store.priceOf(post);
    const after = me.wallet - price;
    const short = after < 0;

    const m = UI.openModal({
      title: 'Buy superchat',
      className: 'modal--confirm',
      body: `
        <div class="buy-summary">
          <div class="buy-stage night-sky tinted" style="${sc.styleVars()}">${sc.render({ size: 128, seed: post.id })}</div>
          <p class="buy-name">${esc(sc.fullName)}</p>
          <p class="buy-from">Sold by <a href="${UI.profileUrl(seller.id)}">${esc(seller.name)}</a></p>
        </div>
        <dl class="ledger">
          <div><dt>Price</dt><dd>${UI.money(price)}</dd></div>
          <div><dt>Your wallet</dt><dd>${UI.money(me.wallet)}</dd></div>
          <div class="ledger-total"><dt>After purchase</dt><dd>${short ? 'Not enough' : UI.money(after)}</dd></div>
        </dl>
        ${short ? `<p class="form-error" role="alert">You need ${UI.money(-after)} more to buy this superchat.</p>` : ''}
        ${!post.forSale ? '<p class="field-hint">The owner hasn\'t listed this one, so you pay the standard price.</p>' : ''}
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-cmd="cancel">Cancel</button>
          <button type="button" class="btn btn-buy" data-cmd="confirm"${short ? ' disabled' : ''}>Buy for ${UI.money(price)}</button>
        </div>`,
    });

    m.body.querySelector('[data-cmd="cancel"]').addEventListener('click', () => m.close());
    m.body.querySelector('[data-cmd="confirm"]').addEventListener('click', (e) => {
      const pt = pointFrom(e.currentTarget);
      const res = Store.purchase(postId);
      m.close();
      if (!res.ok) { UI.toast(res.error); return; }
      FX.summon(sc, pt.x, pt.y, {
        title: `${sc.animal} is yours`,
        line: `${UI.money(res.price)} paid to ${res.seller.name}`,
        person: 'Added to your superchats',
      });
      UI.toast('Added to your superchats. List it from your profile to sell it.', { href: UI.profileUrl(Store.meId), action: 'Profile' });
      if (onDone) onDone(res);
    });
  }

  // ---------------------------------------------------------
  // List one of your posts, or change its price
  // ---------------------------------------------------------
  function editListing(postId, { onDone } = {}) {
    const post = Store.post(postId);
    if (!post || !Store.isMe(post.ownerId)) return;
    const sc = Store.superchatOf(post);
    const editing = post.forSale;
    const start = Store.priceOf(post);

    const m = UI.openModal({
      title: editing ? 'Edit price' : 'List for sale',
      className: 'modal--confirm',
      body: `
        <form class="form" novalidate>
          <div class="mini-summary">
            <span class="mini-stage night-sky tinted" style="${sc.styleVars()}">${sc.render({ size: 56, seed: post.id })}</span>
            <span><strong>${esc(sc.fullName)}</strong><small>Standard price ${UI.money(sc.price)}</small></span>
          </div>
          ${priceField({ value: start, label: 'Your price' })}
          <p class="form-error" data-err="price" role="alert"></p>
          <p class="field-hint">Listed superchats show up in the Marketplace.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" data-cmd="cancel">Cancel</button>
            <button type="submit" class="btn btn-buy" data-cmd="save"></button>
          </div>
        </form>`,
    });

    const form = m.body.querySelector('form');
    const input = form.elements.price;
    const submit = form.querySelector('[data-cmd="save"]');
    const err = form.querySelector('[data-err="price"]');
    const label = () => {
      const n = Number(input.value);
      submit.textContent = `${editing ? 'Save price' : 'List for'} ${n >= 1 ? UI.money(n) : ''}`.trim();
    };
    label();
    input.addEventListener('input', () => { err.textContent = ''; label(); });
    form.querySelector('[data-cmd="cancel"]').addEventListener('click', () => m.close());
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.listForSale(postId, input.value);
      if (!res.ok) { err.textContent = res.error; input.focus(); return; }
      m.close();
      UI.toast(editing ? 'Price updated' : 'Listed on the Marketplace', { href: 'index.html', action: 'Open Marketplace' });
      if (onDone) onDone(res);
    });
    setTimeout(() => input.select(), 60);
  }

  // ---------------------------------------------------------
  // Sell a superchat: you can only sell ones you own
  // ---------------------------------------------------------
  function sell({ onDone } = {}) {
    const owned = Store.postsBy(Store.meId).filter((p) => !p.forSale);

    if (!owned.length) {
      const all = Store.postsBy(Store.meId).length;
      const m = UI.openModal({
        title: 'List a superchat',
        className: 'modal--confirm',
        body: `
          <div class="empty-state">
            <p class="empty-title">${all ? 'Everything is already listed' : 'You don\'t own any superchats yet'}</p>
            <p>${all ? 'All your superchats are for sale. Remove a listing to change it.' : 'Buy one in the Marketplace, then come back to sell it.'}</p>
            <a class="btn btn-primary" href="index.html">Open Marketplace</a>
          </div>`,
      });
      m.body.querySelector('a').addEventListener('click', () => m.close());
      return;
    }

    const choice = (p) => {
      const sc = Store.superchatOf(p);
      return `
        <label class="choice">
          <input type="radio" name="pick" value="${esc(p.id)}">
          <span class="choice-card">
            <span class="choice-stage night-sky tinted" style="${sc.styleVars()}">${sc.render({ size: 58, animated: false, seed: p.id, decorative: true })}</span>
            <span class="choice-name">${esc(sc.animal)}</span>
          </span>
        </label>`;
    };

    const m = UI.openModal({
      title: 'List a superchat',
      className: 'modal--sell',
      body: `
        <form class="form" novalidate>
          <p class="modal-sub">Choose one of your superchats (${owned.length} available).</p>
          <fieldset class="choice-grid"><legend class="sr-only">Your superchats</legend>${owned.map(choice).join('')}</fieldset>
          <p class="form-error" data-err="pick" role="alert"></p>
          ${priceField({ label: 'Price' })}
          <p class="field-hint" data-hint="price">Pick a superchat to see its standard price.</p>
          <p class="form-error" data-err="price" role="alert"></p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" data-cmd="cancel">Cancel</button>
            <button type="submit" class="btn btn-buy" data-cmd="save">List for sale</button>
          </div>
        </form>`,
    });

    const form = m.body.querySelector('form');
    const priceInput = form.elements.price;
    const submit = form.querySelector('[data-cmd="save"]');
    const hint = form.querySelector('[data-hint="price"]');
    const errPick = form.querySelector('[data-err="pick"]');
    const errPrice = form.querySelector('[data-err="price"]');
    let priceTouched = false;

    const picked = () => {
      const el = form.querySelector('input[name="pick"]:checked');
      return el ? el.value : null;
    };
    const updateLabel = () => {
      const n = Number(priceInput.value);
      submit.textContent = n >= 1 ? `List for ${UI.money(n)}` : 'List for sale';
    };

    form.addEventListener('change', (e) => {
      if (e.target.name !== 'pick') return;
      const sc = Store.superchatOf(Store.post(picked()));
      hint.textContent = `Standard price for the ${sc.animal}: ${UI.money(sc.price)}`;
      if (!priceTouched) priceInput.value = sc.price;
      errPick.textContent = '';
      updateLabel();
    });
    priceInput.addEventListener('input', () => { priceTouched = true; errPrice.textContent = ''; updateLabel(); });
    form.querySelector('[data-cmd="cancel"]').addEventListener('click', () => m.close());

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = picked();
      if (!id) { errPick.textContent = 'Pick a superchat to sell.'; return; }
      const res = Store.listForSale(id, priceInput.value);
      if (!res.ok) { errPrice.textContent = res.error; priceInput.focus(); return; }
      m.close();
      UI.toast('Listed on the Marketplace', { href: 'index.html', action: 'Open Marketplace' });
      if (onDone) onDone(res);
    });
  }

  // ---------------------------------------------------------
  // Edit profile
  // ---------------------------------------------------------
  function resizeImage(file, max) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) { reject(new Error('Choose an image file (JPG, PNG, GIF or WebP).')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('That file could not be read. Try another image.'));
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const side = Math.min(img.width, img.height);
          const size = Math.min(max, side);
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.onerror = () => reject(new Error('That image could not be opened. Try another one.'));
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function editProfile({ onSaved } = {}) {
    const me = Store.me();
    const draft = { name: me.name, handle: me.handle, bio: me.bio || '', color: me.color, avatar: me.avatar || null };
    const colors = (cfg.avatarColors || []).slice();
    if (!colors.includes(me.color)) colors.unshift(me.color);

    const m = UI.openModal({
      title: 'Edit profile',
      className: 'modal--form',
      body: `
        <form class="form" novalidate>
          <div class="photo-row">
            <span class="photo-preview"></span>
            <div class="photo-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-cmd="photo">Change photo</button>
              <button type="button" class="link-btn" data-cmd="remove-photo">Remove photo</button>
              <input type="file" accept="image/*" hidden>
            </div>
          </div>
          <p class="form-error" data-err="photo" role="alert"></p>

          <label class="field">
            <span class="field-label">Name</span>
            <input name="name" type="text" maxlength="40" autocomplete="name" value="${esc(draft.name)}" required>
          </label>
          <p class="form-error" data-err="name" role="alert"></p>

          <label class="field">
            <span class="field-label">Username</span>
            <span class="input-prefix"><span aria-hidden="true">@</span><input name="handle" type="text" maxlength="24" autocapitalize="off" spellcheck="false" value="${esc(draft.handle)}" required></span>
          </label>
          <p class="form-error" data-err="handle" role="alert"></p>

          <label class="field">
            <span class="field-label">Bio <span class="field-count" data-count>0/150</span></span>
            <textarea name="bio" rows="3" maxlength="150">${esc(draft.bio)}</textarea>
          </label>
          <p class="form-error" data-err="bio" role="alert"></p>

          <fieldset class="field">
            <legend class="field-label">Avatar color</legend>
            <div class="swatches">
              ${colors.map((c) => `<label class="swatch" style="--swatch:${esc(c)}"><input type="radio" name="color" value="${esc(c)}"${c === draft.color ? ' checked' : ''}><span class="sr-only">${esc(c)}</span></label>`).join('')}
            </div>
            <p class="field-hint">Shown behind your initials when you don't have a photo.</p>
          </fieldset>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" data-cmd="cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Save profile</button>
          </div>

          <div class="danger-zone">
            <button type="button" class="link-btn danger" data-cmd="reset">Reset demo data</button>
            <p class="field-hint">Restores every profile, post, wallet and chat from the data files.</p>
          </div>
        </form>`,
    });

    const form = m.body.querySelector('form');
    const preview = form.querySelector('.photo-preview');
    const fileInput = form.querySelector('input[type="file"]');
    const removeBtn = form.querySelector('[data-cmd="remove-photo"]');
    const count = form.querySelector('[data-count]');
    const errs = {};
    form.querySelectorAll('[data-err]').forEach((el) => { errs[el.dataset.err] = el; });

    function paintPreview() {
      preview.innerHTML = UI.userAvatar({ name: form.elements.name.value || draft.name, color: draft.color, avatar: draft.avatar }, { size: 72 });
      removeBtn.hidden = !draft.avatar;
      count.textContent = `${form.elements.bio.value.length}/150`;
    }
    paintPreview();

    form.addEventListener('input', (e) => {
      if (errs[e.target.name]) errs[e.target.name].textContent = '';
      if (e.target.name === 'handle') e.target.value = e.target.value.toLowerCase().replace(/^@/, '');
      paintPreview();
    });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'color') { draft.color = e.target.value; paintPreview(); }
    });

    form.querySelector('[data-cmd="photo"]').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      errs.photo.textContent = '';
      try {
        draft.avatar = await resizeImage(file, 320);
        paintPreview();
      } catch (err) {
        errs.photo.textContent = err.message;
      }
    });
    removeBtn.addEventListener('click', () => { draft.avatar = null; paintPreview(); });
    form.querySelector('[data-cmd="cancel"]').addEventListener('click', () => m.close());

    form.querySelector('[data-cmd="reset"]').addEventListener('click', () => {
      if (!window.confirm('Reset all demo data? Your edits, listings, purchases and chat messages will be replaced with the data files.')) return;
      Store.reset();
      m.close();
      location.reload();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.updateProfile({
        name: form.elements.name.value,
        handle: form.elements.handle.value,
        bio: form.elements.bio.value,
        color: draft.color,
        avatar: draft.avatar,
      });
      if (!res.ok) {
        Object.entries(res.errors).forEach(([k, msg]) => { if (errs[k]) errs[k].textContent = msg; });
        const first = Object.keys(res.errors)[0];
        if (form.elements[first] && form.elements[first].focus) form.elements[first].focus();
        return;
      }
      m.close();
      UI.toast('Profile saved');
      if (onSaved) onSaved();
    });
  }

  T.Commerce = { buy, editListing, sell, editProfile };
})();
