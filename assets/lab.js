/*
 * Statistics Through Intuition — shared UI components for pathway labs.
 * Classic script (no build step, works from file:// and GitHub Pages).
 * Requires assets/stats.js. Exposes window.Lab.
 *
 * Components
 *   Lab.stepper({root, onChange, onFinish})   three-step lab navigation
 *   Lab.prediction(el, {...})                 commit-before-reveal choice prediction
 *   Lab.quiz(el, questions, {onAllSolved})    transfer questions, option-specific feedback
 *   Lab.draggable(el, {...})                  pointer + keyboard slider for SVG marks
 *   Lab.linkTerms(scope, chart)               formula symbol <-> chart element highlighting
 *   Lab.progress(id, state)                   local-only progress (visited/explored/completed)
 */
(function () {
  'use strict';
  const S = window.LabStats;
  const SVGNS = 'http://www.w3.org/2000/svg';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const snap = (v, step) => Math.round(v / step) * step;

  function setAttrs(el, attrs) {
    if (!attrs) return el;
    Object.keys(attrs).forEach(k => {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    return el;
  }
  function append(el, children) {
    children.forEach(c => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) append(el, c);
      else el.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  }
  /** Create an HTML element. Text is always inserted as text, never as HTML. */
  function h(tag, attrs, ...children) { return append(setAttrs(document.createElement(tag), attrs), children); }
  /** Create an SVG element. */
  function s(tag, attrs, ...children) { return append(setAttrs(document.createElementNS(SVGNS, tag), attrs), children); }

  /** Build rich text from parts: strings, or [tag, text] pairs, e.g. ['strong', 'Correct.']. */
  function rich(el, parts) {
    el.textContent = '';
    (parts || []).forEach(p => {
      if (p === null || p === undefined || p === false) return;
      if (Array.isArray(p)) el.append(h(p[0], null, p[1]));
      else el.append(document.createTextNode(String(p)));
    });
    return el;
  }

  const reducedMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- local storage (never sent anywhere; fails silently) ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('sti:' + key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem('sti:' + key, JSON.stringify(value)); } catch (e) { /* private mode */ } }
  };
  const LEVEL = { visited: 1, explored: 2, completed: 3 };
  function progress(moduleId, state) {
    const all = store.get('progress', {}) || {};
    if (state && (LEVEL[state] || 0) > (LEVEL[all[moduleId]] || 0)) {
      all[moduleId] = state;
      store.set('progress', all);
    }
    return all[moduleId] || null;
  }

  /* ---------- screen-reader announcements ---------- */
  let announcer = null;
  function announce(text) {
    if (!announcer) {
      announcer = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
      document.body.append(announcer);
    }
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = text; }, 40);
  }

  /* ---------- scales, ticks, resizing ---------- */
  function scale(d0, d1, r0, r1) {
    const f = v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
    f.invert = p => d0 + (p - r0) / (r1 - r0) * (d1 - d0);
    f.pxPerUnit = (r1 - r0) / (d1 - d0);
    return f;
  }
  function ticks(a, b, step) {
    const out = [], n = Math.round((b - a) / step);
    for (let i = 0; i <= n; i++) out.push(S.round(a + i * step, 6));
    return out;
  }
  /** Smallest label step from `steps` whose labels are at least minPx apart. */
  function labelStep(x, steps, minPx) {
    for (const st of steps) if (st * x.pxPerUnit >= minPx) return st;
    return steps[steps.length - 1];
  }
  function onResize(el, cb) {
    let width = 0, raf = 0;
    const ro = new ResizeObserver(entries => {
      const w = Math.round(entries[0].contentRect.width);
      if (!w || w === width) return;
      width = w;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => cb(w));
    });
    ro.observe(el);
  }

  /** Horizontal axis with ticks, labels, a title and optional end hints. */
  function axis(x, y, opts) {
    const g = s('g', { class: 'axis' });
    const all = ticks(opts.from, opts.to, opts.tick);
    const lab = labelStep(x, opts.labelSteps || [opts.tick], opts.minLabelPx || 38);
    g.append(s('line', { x1: x(opts.from), x2: x(opts.to), y1: y, y2: y }));
    all.forEach(v => {
      const major = Math.abs(v / lab - Math.round(v / lab)) < 1e-6;
      g.append(s('line', { x1: x(v), x2: x(v), y1: y, y2: y + (major ? 6 : 3) }));
      if (major) g.append(s('text', { x: x(v), y: y + 20, 'text-anchor': 'middle', text: S.fmt(v, opts.decimals === undefined ? 1 : opts.decimals) }));
    });
    // On narrow plots the title gets its own line below the end hints (see axisHeight).
    const narrow = axisIsNarrow(x, opts);
    if (opts.title) g.append(s('text', { class: 'title', x: (x(opts.from) + x(opts.to)) / 2, y: y + (narrow ? 58 : 42), 'text-anchor': 'middle', text: opts.title }));
    if (opts.leftHint) g.append(s('text', { x: x(opts.from), y: y + 40, 'text-anchor': 'start', text: opts.leftHint }));
    if (opts.rightHint) g.append(s('text', { x: x(opts.to), y: y + 40, 'text-anchor': 'end', text: opts.rightHint }));
    return g;
  }

  function axisIsNarrow(x, opts) {
    return !!(opts.leftHint || opts.rightHint) && (x(opts.to) - x(opts.from)) < 520;
  }
  /** Vertical space (px) the axis needs below its line. */
  function axisHeight(x, opts) { return axisIsNarrow(x, opts) ? 64 : 48; }

  /** A small dark tooltip inside an SVG. */
  function svgTip(svg) {
    const g = s('g', { class: 'tip', visibility: 'hidden', 'aria-hidden': 'true' });
    const rect = s('rect', { rx: 4, ry: 4, height: 22 });
    const text = s('text', { y: 15 });
    g.append(rect, text);
    svg.append(g);
    return {
      show(px, py, label) {
        text.textContent = label;
        const w = text.getComputedTextLength() + 14;
        const W = svg.viewBox.baseVal ? svg.viewBox.baseVal.width : 600;
        const left = clamp(px - w / 2, 2, W - w - 2);
        rect.setAttribute('width', w);
        text.setAttribute('x', 7);
        g.setAttribute('transform', 'translate(' + left + ',' + (py - 30) + ')');
        g.setAttribute('visibility', 'visible');
        svg.append(g); // keep on top
      },
      hide() { g.setAttribute('visibility', 'hidden'); }
    };
  }

  /* ---------- draggable marks (pointer + keyboard, ARIA slider) ---------- */
  function draggable(el, cfg) {
    const step = cfg.step || 0.01, big = cfg.big || step * 10;
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-orientation', 'horizontal');
    el.setAttribute('aria-label', cfg.label);
    el.setAttribute('aria-valuemin', cfg.min);
    el.setAttribute('aria-valuemax', cfg.max);
    const disabled = () => !!(cfg.disabled && cfg.disabled());

    function sync() {
      const v = cfg.get();
      el.setAttribute('aria-valuenow', S.round(v, 4));
      el.setAttribute('aria-valuetext', cfg.text ? cfg.text(v) : String(v));
      el.setAttribute('aria-disabled', disabled() ? 'true' : 'false');
      el.classList.toggle('locked', disabled());
    }
    function put(v, source) {
      cfg.set(S.round(clamp(snap(v, step), cfg.min, cfg.max), 6), source);
      sync();
    }

    let pid = null, offset = 0;
    el.addEventListener('pointerdown', e => {
      if (disabled() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      pid = e.pointerId;
      offset = cfg.grabOffset === false ? 0 : cfg.toValue(e.clientX) - cfg.get();
      try { el.setPointerCapture(pid); } catch (err) { /* ignore */ }
      el.classList.add('active');
      if (el.focus) el.focus({ preventScroll: true });
      if (cfg.onStart) cfg.onStart('pointer');
      if (cfg.grabOffset === false) put(cfg.toValue(e.clientX), 'pointer');
    });
    el.addEventListener('pointermove', e => {
      if (pid === null || e.pointerId !== pid) return;
      put(cfg.toValue(e.clientX) - offset, 'pointer');
    });
    const end = () => {
      if (pid === null) return;
      try { el.releasePointerCapture(pid); } catch (err) { /* ignore */ }
      pid = null;
      el.classList.remove('active');
      if (cfg.onEnd) cfg.onEnd('pointer');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    // consecutive key presses count as one gesture (ends after a short pause or on blur)
    let keyTimer = 0, keyActive = false;
    const keyEnd = () => {
      clearTimeout(keyTimer);
      if (!keyActive) return;
      keyActive = false;
      if (cfg.onEnd) cfg.onEnd('key');
    };
    el.addEventListener('keydown', e => {
      if (disabled()) return;
      const v = cfg.get();
      let nv = null;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nv = v - (e.shiftKey ? big : step);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nv = v + (e.shiftKey ? big : step);
      else if (e.key === 'PageDown') nv = v - big;
      else if (e.key === 'PageUp') nv = v + big;
      else if (e.key === 'Home') nv = cfg.min;
      else if (e.key === 'End') nv = cfg.max;
      if (nv === null) return;
      e.preventDefault();
      if (!keyActive) { keyActive = true; if (cfg.onStart) cfg.onStart('key'); }
      put(nv, 'key');
      clearTimeout(keyTimer);
      keyTimer = setTimeout(keyEnd, 700);
    });
    el.addEventListener('blur', keyEnd);
    sync();
    return { sync };
  }

  /* ---------- three-step lab navigation ---------- */
  function stepper(opts) {
    const root = opts.root;
    const tabs = $$('[data-step]', root);
    const panels = $$('[data-panel]', root);
    const back = $('[data-back]', root), next = $('[data-next]', root);
    const last = tabs.length - 1;
    let cur = -1;
    function go(i, focusHeading) {
      i = clamp(i, 0, last);
      const prev = cur;
      cur = i;
      tabs.forEach((t, k) => { if (k === i) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
      panels.forEach(p => { p.hidden = Number(p.dataset.panel) !== i; });
      $$('[data-from]').forEach(el => { el.hidden = i < Number(el.dataset.from); });
      back.disabled = i === 0;
      next.textContent = i === last ? (opts.finishLabel || 'Transfer questions ↓') : 'Next →';
      if (opts.onChange) opts.onChange(i, prev);
      if (focusHeading) {
        const head = $('[data-panel="' + i + '"] h2', root);
        if (head) head.focus({ preventScroll: false });
      }
    }
    tabs.forEach(t => t.addEventListener('click', () => go(Number(t.dataset.step))));
    back.addEventListener('click', () => go(cur - 1, true));
    next.addEventListener('click', () => {
      if (cur === last) { if (opts.onFinish) opts.onFinish(); }
      else go(cur + 1, true);
    });
    return { go, get current() { return cur; } };
  }

  /* ---------- choice list shared by predictions and transfer questions ---------- */
  let uid = 0;
  function choiceList(legend, options, lettered) {
    const name = 'choice-' + (++uid);
    const fs = h('fieldset', { class: 'choices' }, h('legend', null, legend));
    const inputs = options.map((o, i) => {
      const id = name + '-' + i;
      const input = h('input', { type: 'radio', name, id, value: o.id });
      const text = (lettered ? String.fromCharCode(65 + i) + '. ' : '') + o.label;
      fs.append(h('label', { class: 'choice', for: id }, input, h('span', null, text)));
      return input;
    });
    return {
      el: fs,
      inputs,
      value() { const c = inputs.find(i => i.checked); return c ? c.value : null; },
      disable(on) { inputs.forEach(i => { i.disabled = on; }); },
      mark(id, cls) {
        inputs.forEach(i => {
          if (i.value !== id) return;
          const label = i.closest('.choice');
          label.classList.add(cls);
          // a text cue as well as colour
          label.append(h('span', { class: 'tag' }, cls === 'is-right' ? 'correct' : 'your answer'));
        });
      },
      clearMarks() {
        inputs.forEach(i => {
          const label = i.closest('.choice');
          label.classList.remove('is-right', 'is-wrong');
          label.querySelectorAll('.tag').forEach(t => t.remove());
        });
      }
    };
  }

  /**
   * Commit-before-reveal prediction.
   * opts: { question, options: [{id, label}], reason: bool, lockLabel, onLock(choiceId, reasonText) }
   */
  function prediction(container, opts) {
    const box = h('div', { class: 'predict' });
    box.append(h('p', { class: 'label' }, opts.title || 'Your prediction'));
    const list = choiceList(opts.question, opts.options, false);
    box.append(list.el);
    let reasonInput = null;
    if (opts.reason) {
      const rid = 'reason-' + (++uid);
      reasonInput = h('textarea', { id: rid, rows: 2, class: 'reason', placeholder: 'One sentence is enough' });
      box.append(h('label', { for: rid, class: 'reason-label' }, 'Why? (optional, stays on this page)'), reasonInput);
    }
    const lock = h('button', { type: 'button', class: 'btn primary', disabled: true }, opts.lockLabel || 'Lock in my prediction');
    const note = h('p', { class: 'your-pick', hidden: true });
    box.append(h('div', { class: 'actions' }, lock), note);
    container.append(box);
    list.inputs.forEach(i => i.addEventListener('change', () => { lock.disabled = false; }));
    const state = { locked: false, value: null, reason: '' };
    lock.addEventListener('click', () => {
      const v = list.value();
      if (!v) return;
      state.locked = true;
      state.value = v;
      state.reason = reasonInput ? reasonInput.value.trim() : '';
      list.disable(true);
      if (reasonInput) reasonInput.disabled = true;
      lock.hidden = true;
      const chosen = opts.options.find(o => o.id === v);
      note.hidden = false;
      note.textContent = 'Locked in: ' + chosen.label;
      if (opts.onLock) opts.onLock(v, state.reason);
    });
    return {
      state,
      box,
      reveal(correctId) {
        list.mark(correctId, 'is-right');
        if (state.value && state.value !== correctId) list.mark(state.value, 'is-wrong');
      }
    };
  }

  /**
   * Transfer questions with feedback written for every option.
   * question: { id, context, prompt, options: [{id, label, correct, feedback}] }
   */
  function quiz(container, questions, opts) {
    const solved = new Set();
    questions.forEach((q, qi) => {
      const card = h('article', { class: 'question', 'aria-labelledby': 'q-' + q.id + '-ctx' });
      card.append(h('p', { class: 'context', id: 'q-' + q.id + '-ctx' }, 'Question ' + (qi + 1) + ' · ' + q.context));
      const list = choiceList(q.prompt, q.options, true);
      const check = h('button', { type: 'button', class: 'btn primary' }, 'Check answer');
      const fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
      card.append(list.el, h('div', { class: 'actions' }, check), fb);
      container.append(card);
      check.addEventListener('click', () => {
        const v = list.value();
        list.clearMarks();
        if (!v) { fb.className = 'feedback try'; rich(fb, ['Choose an answer first.']); return; }
        const o = q.options.find(x => x.id === v);
        list.mark(v, o.correct ? 'is-right' : 'is-wrong');
        fb.className = 'feedback ' + (o.correct ? 'good' : 'try');
        rich(fb, [['strong', o.correct ? 'Correct.' : 'Not quite — try another option.'], o.feedback]);
        if (o.correct) {
          card.classList.add('solved');
          solved.add(q.id);
          if (solved.size === questions.length && opts && opts.onAllSolved) opts.onAllSolved();
        }
      });
    });
    return { solved };
  }

  /* ---------- formula symbols <-> chart elements ---------- */
  function linkTerms(scope, chart) {
    $$('[data-term]', scope).forEach(t => {
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '0');
      const keys = t.dataset.term.split(' ');
      const on = () => {
        t.classList.add('is-linked');
        keys.forEach(k => $$('[data-term-target~="' + k + '"]', chart).forEach(e => e.classList.add('is-linked')));
      };
      const off = () => {
        t.classList.remove('is-linked');
        $$('.is-linked', chart).forEach(e => e.classList.remove('is-linked'));
      };
      t.addEventListener('mouseenter', on);
      t.addEventListener('mouseleave', off);
      t.addEventListener('focus', on);
      t.addEventListener('blur', off);
    });
  }

  /** Mark a task list item as current / done / todo. */
  function setTask(li, state) {
    li.classList.remove('todo', 'current', 'done');
    li.classList.add(state);
    li.setAttribute('aria-current', state === 'current' ? 'step' : 'false');
  }

  window.Lab = {
    $, $$, h, s, rich, clamp, snap, scale, ticks, axis, axisHeight, svgTip, onResize,
    draggable, stepper, prediction, quiz, linkTerms, setTask,
    store, progress, announce, reducedMotion,
    fmt: S.fmt, fmtSigned: S.fmtSigned
  };
})();
