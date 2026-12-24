/*
 * Superchat objects.
 *
 * Every superchat is an instance of the Superchat class, built from a
 * plain config object in data/superchats.js. All rendering goes through
 * the instance, so a new superchat only needs a new entry in the data
 * file — the chat picker, bubbles, posts, marketplace tiles and the
 * summon animation all pick it up automatically.
 */
(function () {
  'use strict';

  const T = window.Texter;
  const { UI } = T;

  const MOTIONS = ['float', 'prowl', 'swim', 'fly', 'hop', 'glide'];

  const DEFAULTS = {
    animal: 'Creature',
    emoji: '✨',
    color: '#8a8f99',
    glow: '#ffffff',
    price: 0,
    ring: false,
    motion: 'float',
    description: '',
  };

  class Superchat {
    constructor(config) {
      if (!config || !config.id) throw new Error('Every superchat needs an "id".');
      Object.assign(this, DEFAULTS, config);
      this.id = String(this.id);
      this.price = Math.max(0, Number(this.price) || 0);
      this.ring = Boolean(this.ring);
      if (!MOTIONS.includes(this.motion)) {
        console.warn(`[Texter] Superchat "${this.id}" has unknown motion "${this.motion}". Using "float". Options: ${MOTIONS.join(', ')}`);
        this.motion = 'float';
      }
      Object.freeze(this);
    }

    /** "Lion of The Sun" */
    get fullName() {
      return `${this.animal}`;
    }

    /** "Lion superchat" */
    get title() {
      return `${this.animal} superchat`;
    }

    priceLabel(amount) {
      return UI.money(amount == null ? this.price : amount);
    }

    /** CSS custom properties that colour anything themed by this superchat */
    styleVars() {
      return `--c:${UI.esc(this.color)};--glow:${UI.esc(this.glow)}`;
    }

    /**
     * The 3-D animal avatar: the animal stands in front of its planet,
     * with a halo, a ground shadow and (optionally) a ring that passes
     * behind and in front of the planet.
     *
     * size        number (px) or any CSS length, e.g. '62cqi'
     * animated    false renders a still pose
     * seed        any string; offsets the animation so neighbours differ
     * decorative  true hides it from screen readers
     */
    render({ size = 96, animated = true, seed = '', className = '', decorative = false } = {}) {
      const s = UI.cssSize(size);
      const delay = seed ? UI.hashDelay(seed + this.id) : 0;
      const a11y = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${UI.esc(this.fullName)}"`;
      const classes = ['sc-avatar', `sc-motion-${this.motion}`];
      if (animated) classes.push('is-animated');
      if (className) classes.push(className);
      return `
        <span class="${classes.join(' ')}" style="--sc-size:${s};${this.styleVars()};--sc-delay:${delay}ms" ${a11y}>
          <span class="sc-halo"></span>
          ${this.ring ? '<span class="sc-ring sc-ring-back"></span>' : ''}
          <span class="sc-planet"><span class="sc-surface"></span></span>
          ${this.ring ? '<span class="sc-ring sc-ring-front"></span>' : ''}
          <span class="sc-shadow"></span>
          <span class="sc-animal"><span class="sc-animal-inner">${UI.esc(this.emoji)}</span></span>
        </span>`;
    }

    toElement(options) {
      const wrap = document.createElement('span');
      wrap.innerHTML = this.render(options).trim();
      return wrap.firstElementChild;
    }
  }

  // ---------------------------------------------------------
  // Catalog: loads every entry from data/superchats.js
  // ---------------------------------------------------------
  const registry = new Map();

  const Superchats = {
    MOTIONS,
    load(list) {
      (list || []).forEach((config) => {
        try {
          const sc = new Superchat(config);
          if (registry.has(sc.id)) console.warn(`[Texter] Duplicate superchat id "${sc.id}" — the later one wins.`);
          registry.set(sc.id, sc);
        } catch (err) {
          console.error('[Texter] Skipped a superchat:', err.message, config);
        }
      });
    },
    all() {
      return Array.from(registry.values());
    },
    get(id) {
      return registry.get(id) || null;
    },
    has(id) {
      return registry.has(id);
    },
  };

  Superchats.load((window.TEXTER_DATA || {}).superchats);

  T.Superchat = Superchat;
  T.Superchats = Superchats;
})();
