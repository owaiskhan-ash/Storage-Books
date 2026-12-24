/**
 * Glass folders, as real objects.
 *
 * Ported from the "Glass Folder Cards" React component into framework-free
 * DOM: three layers back to front, a back panel holding a piece of artwork,
 * the files the folder contains, and a frosted-glass front panel that blurs
 * whatever sits behind it. Nothing is a picture of a folder; the sheets are
 * real elements between real panels, so the glass frosts them as they move.
 *
 * - Rest: flat and closed, the tops of the files only just showing.
 * - Hover / focus: the front panel leans out on its bottom hinge.
 * - Open: the panel falls further, the files rise out and fan.
 * - Menu (···): a frosted menu you can drive from the keyboard.
 *
 * Self-contained: only the shared artwork painter is imported.
 */

import { ART_PRESETS, fanSlot, hashString, paintArt, rng } from './folder-art.js';

// Geometry, in the folder's own units. The stage is drawn at 340 × 272 and
// scaled to the container width, so the shapes can be fixed paths.
const W = 340;
const H = 272;
const HEADROOM = 54;
const FRONT_TOP = 74;
const FRONT_H = H - FRONT_TOP;
const SHEET_W = 272;
const SHEET_H = 184;
const MAX_VISIBLE = 4;

const BACK_PATH =
  'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
const FRONT_PATH =
  'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 ' +
  (FRONT_H - 22) +
  'A22 22 0 0 1 318 ' +
  FRONT_H +
  'L22 ' +
  FRONT_H +
  'A22 22 0 0 1 0 ' +
  (FRONT_H - 22) +
  'Z';

const SAMPLE_FILES = [
  { name: 'Cover final', meta: 'PNG · 4.8 MB', art: 'ember' },
  { name: 'Moodboard', meta: '24 images', art: 'dusk' },
  { name: 'Brief.pdf', meta: 'PDF · 1.2 MB' },
];

let uidSeq = 0;

// ---------------------------------------------------------------------------
// One shared set of document listeners: Escape and a press outside close
// whatever is open, for every folder on the page.

const instances = new Set();
let listening = false;

function onDocumentKey(event) {
  if (event.key !== 'Escape') return;
  for (const instance of instances) {
    if (instance.menuOpen) {
      event.stopPropagation();
      instance.setMenuOpen(false);
      instance.keyButton?.focus();
      return;
    }
  }
  for (const instance of instances) {
    if (instance.isOpen()) {
      instance.setOpen(false);
      instance.hitButton?.focus();
      return;
    }
  }
}

function onDocumentPointerDown(event) {
  const target = event.target;
  for (const instance of instances) {
    if (instance.menuOpen && !instance.menuEl?.contains(target) && !instance.keyButton?.contains(target)) {
      instance.setMenuOpen(false);
    }
    if (instance.isOpen() && !instance.menuOpen && !instance.root.contains(target)) {
      instance.setOpen(false);
    }
  }
}

function ensureListeners() {
  if (listening) return;
  listening = true;
  document.addEventListener('keydown', onDocumentKey);
  document.addEventListener('pointerdown', onDocumentPointerDown);
}

const svg = (markup) => {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = markup;
  return wrapper.firstElementChild;
};

const ICON_PLUS =
  '<svg class="gf-glyph gf-glyph--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"></path></svg>';
const ICON_MORE =
  '<svg class="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="11" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="21" y="1.5" width="8" height="9" rx="3.4"></rect></svg>';

function plural(number, singular, pluralForm = `${singular}s`) {
  return `${number.toLocaleString('en')} ${number === 1 ? singular : pluralForm}`;
}

export function createGlassFolder(options = {}) {
  const {
    label = 'My Files',
    meta = null,
    tone = 'light',
    art = 'aurora',
    seed = 3,
    image = null,
    files: initialFiles = SAMPLE_FILES,
    action = 'more',
    onAdd = null,
    onFilesChange = null,
    menu = [],
    labelPlacement = 'bottom-left',
    open: openProp = null,
    defaultOpen = false,
    onOpenChange = null,
    onFileSelect = null,
    appear = true,
    appearDelay = 0,
  } = options;

  const uid = `gf${(uidSeq += 1)}`;
  const root = document.createElement('div');
  root.className = 'gf-root';
  root.dataset.tone = tone;
  root.dataset.place = labelPlacement;
  root.style.setProperty('--gf-uid', uid);

  root.innerHTML = `
    <span class="gf-holder" aria-hidden="true"></span>
    <div class="gf-stage">
      <div class="gf-tilt">
        <div class="gf-shadow" aria-hidden="true"></div>
        <div class="gf-back" aria-hidden="true">
          <div class="gf-art-slot"></div>
          <div class="gf-back-sheen"></div>
        </div>
        <svg class="gf-rim gf-back-rim" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${BACK_PATH}"></path></svg>
        <div class="gf-front">
         <div class="gf-front-glass">
          <div class="gf-tint" aria-hidden="true"></div>
          <div class="gf-spec" aria-hidden="true"></div>
          <svg class="gf-rim gf-front-rim" viewBox="0 0 ${W} ${FRONT_H}" aria-hidden="true">
            <defs>
              <linearGradient id="gf-rim-${uid}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity="0.95"></stop>
                <stop offset="0.35" stop-color="#fff" stop-opacity="0.35"></stop>
                <stop offset="1" stop-color="#fff" stop-opacity="0.12"></stop>
              </linearGradient>
            </defs>
            <path d="${FRONT_PATH}" stroke="url(#gf-rim-${uid})"></path>
          </svg>
          <button class="gf-hit" type="button"></button>
          <div class="gf-label">
            <span class="gf-title"></span>
            <span class="gf-meta"></span>
          </div>
         </div>
        </div>
        <div class="gf-files" role="list"></div>
        <button class="gf-key" type="button"></button>
        <div class="gf-menu" role="menu" aria-label="${label.replace(/"/g, '&quot;')} options"></div>
      </div>
    </div>
  `;

  const stage = root.querySelector('.gf-stage');
  const tilt = root.querySelector('.gf-tilt');
  const backEl = root.querySelector('.gf-back');
  const artSlot = root.querySelector('.gf-art-slot');
  const frontEl = root.querySelector('.gf-front');
  const hitButton = root.querySelector('.gf-hit');
  const titleEl = root.querySelector('.gf-title');
  const metaEl = root.querySelector('.gf-meta');
  const filesEl = root.querySelector('.gf-files');
  const keyButton = root.querySelector('.gf-key');
  const menuEl = root.querySelector('.gf-menu');

  const glassEl = root.querySelector('.gf-front-glass');
  backEl.style.clipPath = `path('${BACK_PATH}')`;
  glassEl.style.clipPath = `path('${FRONT_PATH}')`;

  // ---- files (the folder owns the list once mounted) ----------------------
  let files = initialFiles.map((file, index) => ({ ...file, id: index }));
  let nextId = files.length;
  let droppedId = null;
  let bump = 0;
  let openState = defaultOpen;
  let menuOpen = false;
  let entered = !appear;
  let painted = false;
  let sheetArtRequested = false;
  let scale = 1;
  let lastWidth = 0;

  const isOpen = () => (openProp === null ? openState : openProp);
  const withOpenState = (next) => {
    if (openProp === null) openState = next;
    root.toggleAttribute('data-open', next);
    hitButton.setAttribute('aria-expanded', String(next));
    hitButton.setAttribute('aria-label', `${next ? 'Close' : 'Open'} ${label}, ${metaLine()}`);
    filesEl.toggleAttribute('inert', !next);
    onOpenChange?.(next);
    if (next) paintSheetArt();
  };

  const setOpen = (next) => {
    if (next === isOpen()) return;
    withOpenState(next);
  };

  const setMenuOpen = (next) => {
    menuOpen = next;
    menuEl.toggleAttribute('data-open', next);
    keyButton.setAttribute('aria-expanded', String(next));
    menuEl.querySelectorAll('[role=menuitem]').forEach((item) => {
      item.tabIndex = next ? -1 : undefined;
      item.disabled = !next;
    });
    if (next) menuEl.querySelector('[role=menuitem]')?.focus();
  };

  const metaLine = () => meta ?? plural(files.length, 'item');

  const density = () =>
    Math.min(1.5, Math.max(1, typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1)) * scale;

  // ---- the back panel's artwork -------------------------------------------
  const paintBack = () => {
    if (painted) return;
    painted = true;
    if (image) {
      const img = document.createElement('img');
      img.className = 'gf-art';
      img.src = image;
      img.alt = '';
      img.width = W + 24;
      img.height = H + 24;
      img.draggable = false;
      artSlot.replaceChildren(img);
      return;
    }
    if (art === 'none') return;
    const d = density();
    paintArt(art, seed, Math.round((W + 24) * d), Math.round((H + 24) * d), 0).then((source) => {
      if (!source) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'gf-art';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.style.width = `${W + 24}px`;
      canvas.style.height = `${H + 24}px`;
      canvas.style.maxWidth = 'none';
      canvas.getContext('2d').drawImage(source, 0, 0);
      artSlot.replaceChildren(canvas);
      requestAnimationFrame(() => canvas.setAttribute('data-ready', ''));
    });
  };

  // ---- the files ----------------------------------------------------------
  function paintSheetArt() {
    if (sheetArtRequested) return;
    sheetArtRequested = true;
    filesEl.querySelectorAll('canvas.gf-sheet-art[data-art]').forEach((canvas) => {
      const d = Math.min(density(), 1.25);
      const recipe = canvas.dataset.recipe ? JSON.parse(canvas.dataset.recipe) : canvas.dataset.art;
      paintArt(recipe, Number(canvas.dataset.seed), Math.round(SHEET_W * d), Math.round(SHEET_H * d), 1).then(
        (source) => {
          if (!source) return;
          canvas.width = source.width;
          canvas.height = source.height;
          canvas.style.width = `${SHEET_W}px`;
          canvas.style.height = `${SHEET_H}px`;
          canvas.style.maxWidth = 'none';
          canvas.getContext('2d').drawImage(source, 0, 0);
          requestAnimationFrame(() => canvas.setAttribute('data-ready', ''));
        },
      );
    });
  }

  function renderFiles() {
    const start = Math.max(0, files.length - MAX_VISIBLE);
    const visible = files.slice(start);
    const open = isOpen();
    const nodes = visible.map((file, offset) => {
      const index = start + offset;
      const slot = fanSlot(offset, visible.length);
      const jitter = rng(hashString(file.name) + file.id);
      const picture = Boolean(file.art || file.image);
      const sheet = document.createElement(file.href ? 'a' : 'button');
      sheet.className = `gf-sheet${picture ? ' gf-sheet--art' : ''}${file.id === droppedId ? ' gf-sheet--drop' : ''}`;
      if (file.href) sheet.href = file.href;
      else sheet.type = 'button';
      sheet.style.setProperty('--gf-slot', slot);
      sheet.style.setProperty('--gf-depth', visible.length - 1 - offset);
      sheet.style.setProperty('--gf-jx', `${((jitter() - 0.5) * 10).toFixed(2)}px`);
      sheet.style.setProperty('--gf-jr', `${((jitter() - 0.5) * 3.2).toFixed(2)}deg`);
      sheet.style.zIndex = String(offset + 1);
      sheet.dataset.fileIndex = String(index);

      if (picture) {
        if (file.image) {
          const img = document.createElement('img');
          img.className = 'gf-sheet-art';
          img.src = file.image;
          img.alt = '';
          img.width = SHEET_W;
          img.height = SHEET_H;
          img.draggable = false;
          sheet.append(img);
        } else {
          // The art is queued when the folder first opens, so a closed card
          // pays nothing for artwork nobody can see.
          const canvas = document.createElement('canvas');
          canvas.className = 'gf-sheet-art';
          canvas.setAttribute('aria-hidden', 'true');
          canvas.dataset.art = typeof file.art === 'string' ? file.art : 'recipe';
          canvas.dataset.seed = String(hashString(file.name) % 997);
          if (typeof file.art !== 'string') canvas.dataset.recipe = JSON.stringify(file.art);
          canvas.style.width = `${SHEET_W}px`;
          canvas.style.height = `${SHEET_H}px`;
          canvas.style.maxWidth = 'none';
          sheet.append(canvas);
          if (open) paintSheetArt();
        }
      } else {
        const lines = document.createElement('span');
        lines.className = 'gf-lines';
        lines.setAttribute('aria-hidden', 'true');
        [86, 92, 64, 88, 42].forEach((width) => {
          const line = document.createElement('i');
          line.style.width = `${width}%`;
          lines.append(line);
        });
        sheet.append(lines);
      }

      const head = document.createElement('span');
      head.className = 'gf-sheet-head';
      const name = document.createElement('span');
      name.className = 'gf-sheet-name';
      name.textContent = file.name;
      head.append(name);
      if (file.meta) {
        const fileMeta = document.createElement('span');
        fileMeta.className = 'gf-sheet-meta';
        fileMeta.textContent = file.meta;
        head.append(fileMeta);
      }
      sheet.append(head);

      sheet.addEventListener('animationend', () => {
        if (file.id === droppedId) {
          droppedId = null;
          sheet.classList.remove('gf-sheet--drop');
        }
      });
      sheet.addEventListener('click', () => onFileSelect?.(file, index));
      const slotWrap = document.createElement('div');
      slotWrap.className = 'gf-sheet-slot';
      slotWrap.setAttribute('role', 'listitem');
      slotWrap.append(sheet);
      return slotWrap;
    });
    filesEl.replaceChildren(...nodes);
  }

  const refreshLabel = () => {
    titleEl.textContent = label;
    titleEl.title = label;
    metaEl.textContent = metaLine();
    hitButton.setAttribute('aria-label', `${isOpen() ? 'Close' : 'Open'} ${label}, ${metaLine()}`);
  };

  // roll the count over with the same blur-and-rise the label uses
  const rollMeta = () => {
    metaEl.textContent = metaLine();
    metaEl.style.animation = 'none';
    void metaEl.offsetWidth;
    metaEl.style.animation = '';
  };

  const addFile = () => {
    const made = onAdd?.(files);
    const file = made || { name: `Untitled ${files.length + 1}`, meta: 'Just now' };
    const id = nextId++;
    files = [...files, { ...file, id }];
    droppedId = id;
    bump += 1;
    renderFiles();
    rollMeta();
    frontEl.classList.remove('gf-front--bump');
    void frontEl.offsetWidth;
    frontEl.classList.add('gf-front--bump');
    keyButton.querySelector('.gf-glyph')?.remove();
    keyButton.append(svg(action === 'add' ? ICON_PLUS : ICON_MORE));
    onFilesChange?.(files.map(({ id: _ignored, ...rest }) => rest));
  };

  // ---- front-panel label, key and menu ------------------------------------
  titleEl.textContent = label;
  titleEl.title = label;
  metaEl.textContent = metaLine();
  filesEl.setAttribute('aria-label', `${label} contents`);
  hitButton.setAttribute('aria-expanded', 'false');
  hitButton.setAttribute('aria-label', `Open ${label}, ${metaLine()}`);

  if (action === 'none') {
    keyButton.remove();
  } else {
    keyButton.className = `gf-key gf-key--${action}`;
    keyButton.insertAdjacentHTML('beforeend', action === 'add' ? ICON_PLUS : ICON_MORE);
    keyButton.setAttribute(
      'aria-label',
      action === 'add' ? `Add a file to ${label}` : `More options for ${label}`,
    );
    if (action === 'more') {
      keyButton.setAttribute('aria-haspopup', 'menu');
      keyButton.setAttribute('aria-expanded', 'false');
      keyButton.setAttribute('aria-controls', `gf-menu-${uid}`);
      menuEl.id = `gf-menu-${uid}`;
    }
    keyButton.addEventListener('click', () => {
      if (action === 'add') addFile();
      else setMenuOpen(!menuOpen);
    });
  }

  const menuItems = [
    { label: isOpen() ? 'Close folder' : 'Open folder', onSelect: () => setOpen(!isOpen()) },
    ...menu,
  ];
  for (const [index, item] of menuItems.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.className = `gf-menu-item${item.danger ? ' gf-menu-item--danger' : ''}${index === 0 ? ' gf-menu-item--lead' : ''}`;
    button.textContent = item.label;
    button.disabled = !menuOpen;
    button.addEventListener('click', () => {
      const wasOpen = isOpen();
      setMenuOpen(false);
      keyButton.focus();
      if (index === 0) {
        // the lead item's label follows the folder state
        menuItems[0].label = wasOpen ? 'Open folder' : 'Close folder';
        button.textContent = menuItems[0].label;
      }
      item.onSelect?.();
    });
    menuEl.append(button);
  }
  menuEl.addEventListener('keydown', (event) => {
    const items = [...menuEl.querySelectorAll('[role=menuitem]')];
    const at = items.indexOf(document.activeElement);
    const go = (target) => {
      event.preventDefault();
      items[(target + items.length) % items.length]?.focus();
    };
    if (event.key === 'ArrowDown') go(at + 1);
    else if (event.key === 'ArrowUp') go(at - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(items.length - 1);
    else if (event.key === 'Tab') setMenuOpen(false);
  });
  if (!menuItems.length) menuEl.remove();
  if (action === 'none') menuEl.remove();

  hitButton.addEventListener('click', () => {
    setMenuOpen(false);
    setOpen(!isOpen());
  });

  // ---- pointer: light and parallax follow the cursor, no re-renders -------
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const writeTilt = () => {
    frame = 0;
    root.style.setProperty('--gf-px', pointerX.toFixed(3));
    root.style.setProperty('--gf-py', pointerY.toFixed(3));
  };
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = root.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    if (!frame) frame = requestAnimationFrame(writeTilt);
  });
  root.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
    if (!frame) frame = requestAnimationFrame(writeTilt);
  });

  // ---- fit the fixed-size stage to whatever column it lands in ------------
  const fit = () => {
    const width = root.clientWidth;
    if (!width || Math.abs(width - lastWidth) < 0.5) return;
    lastWidth = width;
    scale = width / W;
    stage.style.transform = `translateY(${(HEADROOM * scale).toFixed(2)}px) scale(${scale.toFixed(5)})`;
  };
  const resizeObserver = typeof ResizeObserver === 'undefined' ? { observe() {}, disconnect() {} } : new ResizeObserver(fit);
  resizeObserver.observe(root);
  fit();

  // ---- entrance: assemble the first time the folder is on screen ----------
  let entranceTimer = 0;
  if (!appear || typeof IntersectionObserver === 'undefined') {
    entered = true;
    root.setAttribute('data-entered', '');
    paintBack();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        entranceTimer = window.setTimeout(() => {
          entered = true;
          root.setAttribute('data-entered', '');
          paintBack();
        }, appearDelay);
      },
      { threshold: 0.25, rootMargin: '120px' },
    );
    io.observe(root);
  }

  filesEl.toggleAttribute('inert', !isOpen());
  root.toggleAttribute('data-open', isOpen());
  if (isOpen()) {
    root.setAttribute('data-open', '');
    filesEl.removeAttribute('inert');
  }
  renderFiles();

  // ---- expose a small handle to the page ---------------------------------
  const instance = {
    root,
    label,
    isOpen,
    setOpen,
    setMenuOpen,
    get menuOpen() {
      return menuOpen;
    },
    get entered() {
      return entered;
    },
    hitButton,
    keyButton: action === 'none' ? null : keyButton,
    menuEl: action === 'none' ? null : menuEl,
    setFiles(nextFiles) {
      files = nextFiles.map((file, index) => ({ ...file, id: index }));
      nextId = files.length;
      sheetArtRequested = false;
      renderFiles();
      rollMeta();
      refreshLabel();
    },
    destroy() {
      instances.delete(instance);
      resizeObserver.disconnect();
      window.clearTimeout(entranceTimer);
      cancelAnimationFrame(frame);
      root.remove();
    },
  };
  instances.add(instance);
  ensureListeners();
  return instance;
}

export { ART_PRESETS };
