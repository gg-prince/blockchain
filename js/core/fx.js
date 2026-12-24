/*
 * Summon effect: sparks burst, the superchat's animal avatar rises
 * over the screen and a plaque announces what happened.
 * Used when sending a superchat in chat and after buying one.
 */
(function () {
  'use strict';

  const T = window.Texter;

  let stage = null;
  let plaque = null;
  let announcer = null;
  let plaqueTimer = null;

  function ensureLayers() {
    if (stage) return;
    stage = document.createElement('div');
    stage.className = 'fx-stage';
    stage.setAttribute('aria-hidden', 'true');

    announcer = document.createElement('div');
    announcer.className = 'sr-only';
    announcer.setAttribute('aria-live', 'polite');

    plaque = document.createElement('div');
    plaque.className = 'plaque';
    plaque.setAttribute('aria-hidden', 'true');
    plaque.innerHTML = `
      <div class="plaque-avatar"></div>
      <div class="plaque-text">
        <p class="plaque-title"></p>
        <p class="plaque-line"></p>
        <p class="plaque-person"></p>
      </div>`;

    document.body.append(stage, announcer, plaque);
  }

  const rand = (min, max) => Math.random() * (max - min) + min;

  function sparks(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const spark = document.createElement('span');
      const angle = rand(0, Math.PI * 2);
      const dist = rand(30, 90);
      spark.className = 'spark';
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty('--spark-color', color);
      spark.style.setProperty('--sx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--sy', `${Math.sin(angle) * dist - 40}px`);
      spark.style.animationDelay = `${rand(0, 0.25)}s`;
      stage.appendChild(spark);
      setTimeout(() => spark.remove(), 1500);
    }
  }

  function rise(sc, x, y) {
    const el = document.createElement('span');
    el.className = 'creature';
    el.innerHTML = sc.render({ size: 88, animated: true, decorative: true });
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--sway', `${rand(18, 42) * (Math.random() < 0.5 ? -1 : 1)}px`);
    stage.appendChild(el);
    el.addEventListener('animationend', (e) => { if (e.target === el) el.remove(); });
    setTimeout(() => el.remove(), 3200);
  }

  function showPlaque(sc, { title = '', line = '', person = '' }) {
    plaque.querySelector('.plaque-avatar').innerHTML = sc.render({ size: 46, animated: false, decorative: true });
    plaque.querySelector('.plaque-title').textContent = title || sc.animal;
    plaque.querySelector('.plaque-line').textContent = line;
    plaque.querySelector('.plaque-person').textContent = person;
    plaque.classList.add('show');
    clearTimeout(plaqueTimer);
    plaqueTimer = setTimeout(() => plaque.classList.remove('show'), 4200);
  }

  function summon(sc, x, y, text = {}) {
    if (!sc) return;
    ensureLayers();
    sparks(x, y, sc.glow);
    rise(sc, x, y);
    showPlaque(sc, text);
    announcer.textContent = [text.title, text.line, text.person].filter(Boolean).join('. ');
  }

  T.FX = { summon };
})();
