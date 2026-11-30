import {
  BRANCH, REPOSITORY, choosePreviews, collectionsFromTree, encodePath,
  formatFileSize, formatFolderDate,
} from './catalog.js';
import { createFolderZip } from './download.js';

const elements = {
  list: document.querySelector('#collection-list'),
  search: document.querySelector('#collection-search'),
  clearSearch: document.querySelector('#clear-search'),
  searchShortcut: document.querySelector('#search-shortcut'),
  count: document.querySelector('#collection-count'),
  visibleCount: document.querySelector('#visible-count'),
  folderTotal: document.querySelector('#folder-total'),
  archiveTotals: document.querySelector('#archive-totals'),
  themeTabs: document.querySelector('#theme-tabs'),
  filterPill: document.querySelector('#filter-pill'),
  sortToggle: document.querySelector('#sort-toggle'),
  sortLabel: document.querySelector('#sort-label'),
  sortArrow: document.querySelector('#sort-arrow'),
  empty: document.querySelector('#empty-state'),
  resetFilters: document.querySelector('#reset-filters'),
  syncStatus: document.querySelector('#sync-status'),
  dialog: document.querySelector('#preview-dialog'),
  closePreview: document.querySelector('#close-preview'),
  previewKicker: document.querySelector('#preview-kicker'),
  previewTitle: document.querySelector('#preview-title'),
  previewSummary: document.querySelector('#preview-summary'),
  previewContent: document.querySelector('#preview-content'),
  dialogSearchWrap: document.querySelector('#dialog-search-wrap'),
  dialogFileSearch: document.querySelector('#dialog-file-search'),
  dialogDownload: document.querySelector('#dialog-download'),
  dialogDownloadBar: document.querySelector('#dialog-download-bar'),
  dialogProgressFill: document.querySelector('#dialog-progress-fill'),
  dialogDownloadStatus: document.querySelector('#dialog-download-status'),
};

const treeUrl = `https://api.github.com/repos/${REPOSITORY}/git/trees/${encodeURIComponent(BRANCH)}?recursive=1`;
const icons = {
  folder: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3.5 6.5h6l2 2h9v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"></path></svg>',
  eye: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M2.5 12s3.4-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.4 5.5-9.5 5.5S2.5 12 2.5 12z"></path><circle cx="12" cy="12" r="2.5"></circle></svg>',
  download: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"></path></svg>',
  file: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8l4 4V20H6zM14 3.5v4h4"></path></svg>',
  sun: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2.3M12 19.2v2.3M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"></path></svg>',
  moon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z"></path></svg>',
  arrowLeft: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6"></path></svg>',
  arrowRight: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6"></path></svg>',
  grid: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"></rect></svg>',
  external: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M14 4h6v6M20 4l-9.5 9.5M10 6H5.5A1.5 1.5 0 0 0 4 7.5v11A1.5 1.5 0 0 0 5.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"></path></svg>',
};

const SORT_MODES = [
  { id: 'newest', label: 'NEWEST FIRST', arrow: '↓', description: 'Newest first' },
  { id: 'oldest', label: 'OLDEST FIRST', arrow: '↑', description: 'Oldest first' },
  { id: 'images', label: 'MOST IMAGES', arrow: '↓', description: 'Most images first' },
];

const nameCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
let cards = [];
let activeFilter = 'all';
let sortModeIndex = 0;
let sceneSeed = 0;
let activeDialogCollection = null;
let lightboxState = null;

const SCENE_STARS = 26;
const SCENE_CLOUDS = 5;

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStarField() {
  const random = mulberry32((sceneSeed = (sceneSeed + 1) | 0) * 7919 + 13);
  const field = makeElement('span', 'card-stars');
  field.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < SCENE_STARS; index += 1) {
    const star = makeElement('i', 'card-star');
    const size = (random() * 1.7 + 0.85).toFixed(2);
    star.style.setProperty('--x', `${(random() * 100).toFixed(2)}%`);
    star.style.setProperty('--y', `${(random() * 100).toFixed(2)}%`);
    star.style.setProperty('--size', `${size}px`);
    star.style.setProperty('--delay', `${(random() * 5.5).toFixed(2)}s`);
    star.style.setProperty('--duration', `${(random() * 2.6 + 2.2).toFixed(2)}s`);
    if (index % 7 === 0) star.classList.add('is-large');
    field.append(star);
  }
  return field;
}

function makeCloudLayer() {
  const random = mulberry32((sceneSeed = (sceneSeed + 1) | 0) * 5501 + 29);
  const layer = makeElement('span', 'card-clouds');
  layer.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < SCENE_CLOUDS; index += 1) {
    const cloud = makeElement('i', 'card-cloud');
    cloud.style.setProperty('--y', `${(random() * 52 + 4).toFixed(2)}%`);
    cloud.style.setProperty('--scale', `${(random() * 0.5 + 0.6).toFixed(2)}`);
    cloud.style.setProperty('--drift', `${(random() * 12 + 20).toFixed(1)}s`);
    cloud.style.setProperty('--delay', `${(-random() * 26).toFixed(1)}s`);
    layer.append(cloud);
  }
  return layer;
}

function makeCardScene(theme) {
  if (theme !== 'night' && theme !== 'day') return null;
  const scene = makeElement('span', `card-scene card-scene-${theme}`);
  scene.setAttribute('aria-hidden', 'true');
  scene.append(theme === 'night' ? makeStarField() : makeCloudLayer());
  if (theme === 'night') {
    const moon = makeElement('i', 'card-moon');
    const shooting = makeElement('i', 'card-shooting-star');
    scene.append(moon, shooting);
  } else {
    const sun = makeElement('i', 'card-sun');
    scene.append(sun);
  }
  return scene;
}

function assetUrl(path) {
  return new URL(`./${encodePath(path)}`, document.baseURI).href;
}

function plural(number, singular, pluralForm = `${singular}s`) {
  return `${number.toLocaleString('en')} ${number === 1 ? singular : pluralForm}`;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatReadableFilename(relativePath) {
  const base = relativePath.split('/').pop() || relativePath;
  const withoutExt = base.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/[-_]+marketing$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const numbered = cleaned.match(/^(\d{1,3})\s+(.*)$/);
  if (numbered && numbered[2]) {
    const rest = numbered[2].charAt(0).toUpperCase() + numbered[2].slice(1);
    return `${numbered[1].padStart(2, '0')} · ${rest}`;
  }
  return cleaned || relativePath;
}

function updateFilterPill() {
  if (!elements.themeTabs || !elements.filterPill) return;
  const activeBtn = elements.themeTabs.querySelector('.filter-tab.is-active');
  if (!activeBtn) return;
  const x = activeBtn.offsetLeft;
  const width = activeBtn.offsetWidth;
  elements.filterPill.style.width = `${width}px`;
  elements.filterPill.style.transform = `translate3d(${x}px, 0, 0)`;
  elements.filterPill.classList.add('is-ready');
}

function compareCollections(a, b, modeId) {
  if (modeId === 'images') {
    if (b.images.length !== a.images.length) return b.images.length - a.images.length;
    if (b.bytes !== a.bytes) return b.bytes - a.bytes;
  }
  if (a.date && b.date && a.date.timestamp !== b.date.timestamp) {
    return modeId === 'oldest' ? a.date.timestamp - b.date.timestamp : b.date.timestamp - a.date.timestamp;
  }
  if (a.date && !b.date) return -1;
  if (!a.date && b.date) return 1;
  return nameCollator.compare(a.name, b.name);
}

function makeCard(collection, index) {
  const theme = collection.theme || 'plain';
  const card = makeElement('article', `collection-card card-theme-${theme}`);
  card.dataset.theme = theme;
  card.dataset.search = `${collection.name} ${formatFolderDate(collection.date)} ${theme}`.toLocaleLowerCase();
  card.style.setProperty('--card-index', String(Math.min(index, 11)));

  const heading = makeElement('div', 'card-heading');
  const folderIcon = makeElement('span', 'folder-icon');
  folderIcon.dataset.theme = theme;
  folderIcon.innerHTML = icons.folder;
  const headingText = makeElement('div', 'card-heading-text');
  const title = makeElement('h2', 'card-title', collection.name);
  title.title = collection.name;
  const details = [plural(collection.images.length, 'image'), formatFileSize(collection.bytes)].filter(Boolean);
  const subtitle = makeElement('p', 'card-subtitle', details.join(' · '));
  headingText.append(title, subtitle);
  heading.append(folderIcon, headingText);

  if (theme === 'day' || theme === 'night') {
    const badge = makeElement('span', `theme-badge theme-badge-${theme}`);
    badge.innerHTML = `${theme === 'day' ? icons.sun : icons.moon}<span>${theme === 'day' ? 'Day' : 'Night'}</span>`;
    heading.append(badge);
  }

  // The preview area is a button too, so it works like opening a Drive folder.
  const previewArea = makeElement('button', 'card-preview');
  previewArea.type = 'button';
  previewArea.setAttribute('aria-label', `Preview ${collection.name}`);
  previewArea.addEventListener('click', () => openPreview(collection));
  const scene = makeCardScene(theme);
  if (scene) previewArea.append(scene);

  const previews = choosePreviews(collection, 4);
  if (previews.length) {
    const grid = makeElement('div', 'card-image-grid');
    grid.dataset.count = String(previews.length);
    previews.forEach(file => {
      const frame = makeElement('span', 'card-image');
      const inner = makeElement('span', 'card-image-frame');
      const image = document.createElement('img');
      image.src = assetUrl(file.path);
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      inner.append(image);
      frame.append(inner);
      grid.append(frame);
    });
    previewArea.append(grid);

    const remaining = collection.images.length - previews.length;
    const inspectBadge = makeElement('span', 'card-inspect-pill');
    inspectBadge.setAttribute('aria-hidden', 'true');
    inspectBadge.textContent = remaining > 0 ? `+${remaining} more` : 'Inspect';
    previewArea.append(inspectBadge);
  } else {
    const placeholder = makeElement('span', 'preview-placeholder');
    placeholder.innerHTML = icons.folder;
    placeholder.append(document.createTextNode('No image preview'));
    previewArea.append(placeholder);
  }

  const bottom = makeElement('div', 'card-bottom');
  const meta = makeElement('div', 'card-meta');
  meta.append(
    makeElement('span', 'card-date', formatFolderDate(collection.date)),
    makeElement('span', 'card-file-count', plural(collection.files.length, 'file')),
  );
  const actions = makeElement('div', 'card-actions');
  const preview = makeElement('button', 'button button-secondary');
  preview.type = 'button';
  preview.innerHTML = `${icons.eye}<span>Preview</span>`;
  preview.append(makeElement('span', 'visually-hidden', ` ${collection.name}`));
  preview.addEventListener('click', () => openPreview(collection));

  const download = makeElement('button', 'button button-primary download-button');
  download.type = 'button';
  // Only fixed icons use innerHTML; folder and file names always use textContent.
  download.innerHTML = `${icons.download}<span class="button-label">Download</span>`;
  download.append(makeElement('span', 'visually-hidden', ` folder ${collection.name} as a ZIP`));

  const progressWrap = makeElement('div', 'card-progress-wrap');
  progressWrap.hidden = true;
  const progressBar = makeElement('div', 'download-progress');
  progressBar.setAttribute('aria-hidden', 'true');
  const progressFill = makeElement('span', 'download-progress-fill');
  progressBar.append(progressFill);
  progressWrap.append(progressBar);

  const status = makeElement('p', 'download-status');
  status.setAttribute('role', 'status');

  const uiHandles = { button: download, status, progressWrap, progressFill };
  collection._cardDownloadUi = uiHandles;

  download.addEventListener('click', () => downloadCollection(collection));
  actions.append(preview, download);
  bottom.append(meta, actions, progressWrap, status);
  card.append(heading, previewArea, bottom);
  return card;
}

function preloadLightboxNeighbors(previews, index) {
  [index - 1, index + 1].forEach(neighbor => {
    if (neighbor >= 0 && neighbor < previews.length) {
      const img = new Image();
      img.src = assetUrl(previews[neighbor].path);
    }
  });
}

function updateLightboxView() {
  if (!lightboxState) return;
  const { previews, index, stageImg, counterEl, captionTitle, captionPath, openOriginal, prevBtn, nextBtn } = lightboxState;
  const current = previews[index];
  if (!current) return;
  const url = assetUrl(current.path);
  stageImg.src = url;
  stageImg.alt = formatReadableFilename(current.relativePath);
  counterEl.textContent = `${index + 1} / ${previews.length}`;
  captionTitle.textContent = formatReadableFilename(current.relativePath);
  captionPath.textContent = [current.relativePath, formatFileSize(current.size)].filter(Boolean).join(' · ');
  openOriginal.href = url;
  prevBtn.disabled = previews.length <= 1;
  nextBtn.disabled = previews.length <= 1;
  preloadLightboxNeighbors(previews, index);
}

function stepLightbox(delta) {
  if (!lightboxState || lightboxState.previews.length <= 1) return;
  const total = lightboxState.previews.length;
  lightboxState.index = (lightboxState.index + delta + total) % total;
  updateLightboxView();
}

function closeLightbox() {
  if (!lightboxState) return;
  const { lightboxEl, gridWrap, savedScrollTop, triggerLink } = lightboxState;
  lightboxEl.remove();
  gridWrap.hidden = false;
  if (elements.dialogSearchWrap && activeDialogCollection?.files.length > 8) {
    elements.dialogSearchWrap.hidden = false;
  }
  elements.previewContent.scrollTop = savedScrollTop;
  lightboxState = null;
  if (triggerLink && typeof triggerLink.focus === 'function') {
    triggerLink.focus({ preventScroll: true });
  }
}

function openLightbox(previews, startIndex, gridWrap, triggerLink) {
  if (!previews.length) return;
  const savedScrollTop = elements.previewContent.scrollTop;
  gridWrap.hidden = true;
  if (elements.dialogSearchWrap) elements.dialogSearchWrap.hidden = true;

  const lightboxEl = makeElement('div', 'lightbox-view');
  const bar = makeElement('div', 'lightbox-bar');

  const backBtn = makeElement('button', 'button button-secondary lightbox-back');
  backBtn.type = 'button';
  backBtn.innerHTML = `${icons.grid}<span>All images</span>`;
  backBtn.addEventListener('click', closeLightbox);

  const counterEl = makeElement('span', 'lightbox-counter');

  const openOriginal = makeElement('a', 'button button-secondary lightbox-original');
  openOriginal.target = '_blank';
  openOriginal.rel = 'noopener noreferrer';
  openOriginal.innerHTML = `<span>Open original</span>${icons.external}`;

  bar.append(backBtn, counterEl, openOriginal);

  const stage = makeElement('div', 'lightbox-stage');
  const prevBtn = makeElement('button', 'icon-button lightbox-nav lightbox-prev');
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous image');
  prevBtn.innerHTML = icons.arrowLeft;
  prevBtn.addEventListener('click', () => stepLightbox(-1));

  const figure = makeElement('div', 'lightbox-figure');
  const stageImg = document.createElement('img');
  stageImg.decoding = 'async';
  figure.append(stageImg);

  const nextBtn = makeElement('button', 'icon-button lightbox-nav lightbox-next');
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', 'Next image');
  nextBtn.innerHTML = icons.arrowRight;
  nextBtn.addEventListener('click', () => stepLightbox(1));

  stage.append(prevBtn, figure, nextBtn);

  const caption = makeElement('div', 'lightbox-caption');
  const captionTitle = makeElement('p', 'lightbox-title');
  const captionPath = makeElement('p', 'lightbox-sub');
  caption.append(captionTitle, captionPath);

  lightboxEl.append(bar, stage, caption);
  elements.previewContent.append(lightboxEl);
  elements.previewContent.scrollTop = 0;

  lightboxState = {
    previews,
    index: startIndex,
    lightboxEl,
    gridWrap,
    savedScrollTop,
    triggerLink,
    stageImg,
    counterEl,
    captionTitle,
    captionPath,
    openOriginal,
    prevBtn,
    nextBtn,
  };
  updateLightboxView();
  nextBtn.focus({ preventScroll: true });
}

function applyDialogFileFilter() {
  if (!elements.previewContent) return;
  const query = (elements.dialogFileSearch?.value || '').trim().toLocaleLowerCase();
  const items = elements.previewContent.querySelectorAll('[data-file-search]');
  let visibleCount = 0;
  items.forEach(item => {
    const match = !query || item.dataset.fileSearch.includes(query);
    item.hidden = !match;
    if (match) visibleCount += 1;
  });
  const emptyNote = elements.previewContent.querySelector('.dialog-filter-empty');
  if (emptyNote) emptyNote.hidden = visibleCount !== 0;
}

function openPreview(collection) {
  if (lightboxState) lightboxState = null;
  activeDialogCollection = collection;

  const theme = collection.theme || 'plain';
  const batchLabel = theme === 'day' ? 'DAY BATCH' : theme === 'night' ? 'NIGHT BATCH' : 'FOLDER PREVIEW';
  if (elements.previewKicker) elements.previewKicker.textContent = `FOLDER PREVIEW · ${batchLabel}`;

  elements.previewTitle.textContent = collection.name;
  elements.previewSummary.textContent = [
    formatFolderDate(collection.date),
    plural(collection.images.length, 'image'),
    plural(collection.files.length, 'file'),
    formatFileSize(collection.bytes),
  ].filter(Boolean).join(' · ');

  if (elements.dialogFileSearch) elements.dialogFileSearch.value = '';
  if (elements.dialogSearchWrap) {
    elements.dialogSearchWrap.hidden = collection.files.length <= 8;
  }
  if (elements.dialogDownloadBar) {
    elements.dialogDownloadBar.hidden = true;
    elements.dialogDownloadStatus.textContent = '';
    elements.dialogDownloadStatus.classList.remove('is-error');
  }

  elements.previewContent.replaceChildren();
  const gridWrap = makeElement('div', 'dialog-grid-wrap');

  if (collection.previews.length) {
    const gallery = makeElement('div', 'preview-gallery');
    collection.previews.forEach((file, index) => {
      const link = makeElement('a', 'preview-file');
      link.href = assetUrl(file.path);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.fileSearch = `${file.relativePath} ${formatReadableFilename(file.relativePath)}`.toLocaleLowerCase();
      link.setAttribute('aria-label', `Inspect ${file.relativePath}`);

      const imgFrame = makeElement('span', 'preview-file-frame');
      const image = document.createElement('img');
      image.src = assetUrl(file.path);
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      imgFrame.append(image);

      const name = makeElement('span', 'preview-filename', formatReadableFilename(file.relativePath));
      name.title = file.relativePath;
      link.append(imgFrame, name);

      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openLightbox(collection.previews, index, gridWrap, link);
      });

      gallery.append(link);
    });
    gridWrap.append(gallery);
  }

  const otherFiles = collection.files.filter(file => !file.isPreviewable);
  if (otherFiles.length) {
    const section = makeElement('section', 'other-files');
    section.append(makeElement('h3', '', 'OTHER FILES'));
    const list = makeElement('div', 'other-files-list');
    otherFiles.forEach(file => {
      const link = makeElement('a', 'other-file');
      link.href = assetUrl(file.path);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.fileSearch = file.relativePath.toLocaleLowerCase();
      link.innerHTML = icons.file;
      link.append(makeElement('span', '', file.relativePath));
      const sizeText = formatFileSize(file.size);
      if (sizeText) link.append(makeElement('span', 'other-file-size', sizeText));
      list.append(link);
    });
    section.append(list);
    gridWrap.append(section);
  }

  const filterEmpty = makeElement('p', 'dialog-filter-empty', 'No files in this folder match your filter.');
  filterEmpty.hidden = true;
  gridWrap.append(filterEmpty);

  elements.previewContent.append(gridWrap);

  document.body.classList.add('dialog-open');
  if (typeof elements.dialog.showModal === 'function') elements.dialog.showModal();
  else elements.dialog.setAttribute('open', '');
  elements.closePreview.focus({ preventScroll: true });
}

function setDownloadUiState(collection, { busy, buttonText, statusText, isError = false, progress = null, showBar = false }) {
  const cardUi = collection._cardDownloadUi;
  if (cardUi) {
    cardUi.button.disabled = busy;
    const label = cardUi.button.querySelector('.button-label');
    if (label && buttonText) label.textContent = buttonText;
    cardUi.status.classList.toggle('is-error', isError);
    cardUi.status.textContent = statusText;
    cardUi.progressWrap.hidden = !showBar;
    if (progress !== null) {
      cardUi.progressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(3)})`;
    }
  }

  if (activeDialogCollection === collection && elements.dialogDownload) {
    elements.dialogDownload.disabled = busy;
    const dialogLabel = elements.dialogDownload.querySelector('.button-label');
    if (dialogLabel) dialogLabel.textContent = busy ? buttonText : 'Download ZIP';
    if (elements.dialogDownloadBar && elements.dialogDownloadStatus && elements.dialogProgressFill) {
      elements.dialogDownloadBar.hidden = !showBar && !statusText;
      elements.dialogDownloadStatus.classList.toggle('is-error', isError);
      elements.dialogDownloadStatus.textContent = statusText;
      if (progress !== null) {
        elements.dialogProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(3)})`;
      }
    }
  }
}

async function downloadCollection(collection) {
  if (!collection || collection._isDownloading) return;
  collection._isDownloading = true;

  setDownloadUiState(collection, {
    busy: true,
    buttonText: 'Preparing…',
    statusText: 'Getting your files ready. Keep this page open.',
    progress: 0.04,
    showBar: true,
  });

  try {
    const blob = await createFolderZip(collection, {
      JSZip: window.JSZip,
      fetchFile: (path, options) => fetch(assetUrl(path), options),
      onProgress(progress) {
        if (progress.phase === 'fetch') {
          const ratio = progress.total ? (progress.completed / progress.total) * 0.8 : 0.1;
          setDownloadUiState(collection, {
            busy: true,
            buttonText: 'Preparing…',
            statusText: `Gathering files ${progress.completed} of ${progress.total}…`,
            progress: Math.max(0.05, ratio),
            showBar: true,
          });
        } else {
          const ratio = 0.8 + (progress.percent / 100) * 0.2;
          setDownloadUiState(collection, {
            busy: true,
            buttonText: 'Packing…',
            statusText: `Packing your folder… ${progress.percent}%`,
            progress: ratio,
            showBar: true,
          });
        }
      },
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${collection.name.replace(/[<>:"/\\|?*]/g, '_').trim() || 'collection'}.zip`;
    document.body.append(link);
    link.click();
    link.remove();
    // Browsers can start large downloads asynchronously, so don't revoke immediately.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    setDownloadUiState(collection, {
      busy: false,
      buttonText: 'Download',
      statusText: 'Your download is ready.',
      progress: 1,
      showBar: false,
    });
  } catch (error) {
    console.error('Folder download failed:', error);
    setDownloadUiState(collection, {
      busy: false,
      buttonText: 'Download',
      statusText: 'Couldn’t prepare the ZIP. Please try again.',
      isError: true,
      progress: 0,
      showBar: false,
    });
  } finally {
    collection._isDownloading = false;
  }
}

function applyFiltersAndSort({ reorder = false } = {}) {
  const query = elements.search.value.trim().toLocaleLowerCase();
  if (elements.clearSearch) elements.clearSearch.hidden = query.length === 0;
  if (elements.searchShortcut) elements.searchShortcut.hidden = query.length > 0 || document.activeElement === elements.search;

  if (reorder && cards.length > 1) {
    const mode = SORT_MODES[sortModeIndex];
    cards.sort((a, b) => compareCollections(a.collection, b.collection, mode.id));
    cards.forEach(({ card }, idx) => {
      card.style.setProperty('--card-index', String(Math.min(idx, 11)));
      elements.list.append(card);
    });
  }

  let visible = 0;
  for (const { card, collection } of cards) {
    const matchesTheme = activeFilter === 'all' || (collection.theme || 'plain') === activeFilter;
    const matchesSearch = !query || card.dataset.search.includes(query);
    const show = matchesTheme && matchesSearch;
    card.hidden = !show;
    if (show) visible += 1;
  }

  elements.empty.hidden = visible !== 0 || cards.length === 0;

  if (query) {
    elements.count.textContent = 'SEARCH RESULTS';
  } else if (activeFilter === 'day') {
    elements.count.textContent = 'DAY FOLDERS';
  } else if (activeFilter === 'night') {
    elements.count.textContent = 'NIGHT FOLDERS';
  } else {
    elements.count.textContent = 'ALL FOLDERS';
  }
  elements.visibleCount.textContent = `/ ${String(visible).padStart(2, '0')}`;
}

function updateArchiveSummary(collections) {
  if (!elements.archiveTotals) return;
  if (!collections.length) {
    elements.archiveTotals.textContent = '0 folders';
    return;
  }
  const totalImages = collections.reduce((sum, item) => sum + item.images.length, 0);
  const totalBytes = collections.reduce((sum, item) => sum + item.bytes, 0);
  const parts = [
    plural(collections.length, 'folder'),
    plural(totalImages, 'image'),
    formatFileSize(totalBytes),
  ].filter(Boolean);
  elements.archiveTotals.textContent = parts.join(' · ');

  const counts = {
    all: collections.length,
    day: collections.filter(item => item.theme === 'day').length,
    night: collections.filter(item => item.theme === 'night').length,
  };
  document.querySelectorAll('[data-count-for]').forEach(node => {
    const key = node.dataset.countFor;
    if (key && counts[key] !== undefined) {
      node.textContent = String(counts[key]);
    }
  });
  requestAnimationFrame(updateFilterPill);
}

function renderCollections(collections) {
  elements.folderTotal.textContent = String(collections.length).padStart(2, '0');
  elements.folderTotal.setAttribute('aria-label', plural(collections.length, 'folder'));
  updateArchiveSummary(collections);

  elements.list.replaceChildren();
  cards = collections.map((collection, index) => ({
    collection,
    card: makeCard(collection, index),
  }));
  const mode = SORT_MODES[sortModeIndex];
  cards.sort((a, b) => compareCollections(a.collection, b.collection, mode.id));
  cards.forEach(({ card }) => elements.list.append(card));

  elements.list.setAttribute('aria-busy', 'false');
  elements.list.classList.add('is-loaded');

  if (!collections.length) {
    const message = makeElement('div', 'loading-state', 'No folders yet.');
    elements.list.append(message);
  }
  applyFiltersAndSort();
}

function showSyncMessage(message) {
  elements.syncStatus.replaceChildren(document.createTextNode(message));
  const retry = makeElement('button', '', 'Try again');
  retry.type = 'button';
  retry.addEventListener('click', loadCollections, { once: true });
  elements.syncStatus.append(retry);
  elements.syncStatus.hidden = false;
}

async function getTree(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Catalog request failed (HTTP ${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data.tree) || data.truncated) throw new Error('The catalog response was incomplete.');
  return data.tree;
}

async function loadCollections() {
  elements.syncStatus.hidden = true;
  elements.list.setAttribute('aria-busy', 'true');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const tree = await getTree(treeUrl, { signal: controller.signal });
    renderCollections(collectionsFromTree(tree));
  } catch (error) {
    console.warn('Live catalog unavailable:', error);
    try {
      const tree = await getTree(new URL('./site/snapshot.json', document.baseURI));
      renderCollections(collectionsFromTree(tree));
      showSyncMessage('Showing a saved snapshot. Newer folders may be missing until the connection is restored.');
    } catch (snapshotError) {
      console.error('Saved catalog unavailable:', snapshotError);
      cards = [];
      elements.list.replaceChildren();
      elements.list.setAttribute('aria-busy', 'false');
      elements.empty.hidden = true;
      elements.folderTotal.textContent = '?';
      elements.folderTotal.setAttribute('aria-label', 'Number of folders unavailable');
      if (elements.archiveTotals) elements.archiveTotals.textContent = 'Archive unavailable';
      elements.visibleCount.textContent = '';
      showSyncMessage('Couldn’t load folders.');
    }
  } finally {
    clearTimeout(timeout);
  }
}

elements.search.addEventListener('input', () => applyFiltersAndSort());
elements.search.addEventListener('focus', () => {
  if (elements.searchShortcut) elements.searchShortcut.hidden = true;
});
elements.search.addEventListener('blur', () => {
  if (elements.searchShortcut) elements.searchShortcut.hidden = elements.search.value.trim().length > 0;
});
elements.search.addEventListener('keydown', event => {
  if (event.key === 'Escape' && elements.search.value) {
    event.preventDefault();
    elements.search.value = '';
    applyFiltersAndSort();
  }
});

if (elements.clearSearch) {
  elements.clearSearch.addEventListener('click', () => {
    elements.search.value = '';
    applyFiltersAndSort();
    elements.search.focus();
  });
}

if (elements.themeTabs) {
  elements.themeTabs.addEventListener('click', event => {
    const button = event.target.closest('.filter-tab');
    if (!button) return;
    const nextFilter = button.dataset.filter || 'all';
    if (nextFilter === activeFilter) return;
    activeFilter = nextFilter;
    elements.themeTabs.querySelectorAll('.filter-tab').forEach(tab => {
      const isCurrent = tab === button;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-pressed', String(isCurrent));
    });
    updateFilterPill();
    applyFiltersAndSort();
  });
}

if (elements.sortToggle) {
  elements.sortToggle.addEventListener('click', () => {
    sortModeIndex = (sortModeIndex + 1) % SORT_MODES.length;
    const mode = SORT_MODES[sortModeIndex];
    if (elements.sortLabel) elements.sortLabel.textContent = mode.label;
    if (elements.sortArrow) elements.sortArrow.textContent = mode.arrow;
    elements.sortToggle.setAttribute('aria-label', `Sort order: ${mode.description}. Activate to change sort order.`);
    applyFiltersAndSort({ reorder: true });
  });
}

if (elements.resetFilters) {
  elements.resetFilters.addEventListener('click', () => {
    elements.search.value = '';
    activeFilter = 'all';
    if (elements.themeTabs) {
      elements.themeTabs.querySelectorAll('.filter-tab').forEach(tab => {
        const isAll = tab.dataset.filter === 'all';
        tab.classList.toggle('is-active', isAll);
        tab.setAttribute('aria-pressed', String(isAll));
      });
      updateFilterPill();
    }
    applyFiltersAndSort();
  });
}

if (elements.dialogFileSearch) {
  elements.dialogFileSearch.addEventListener('input', applyDialogFileFilter);
}

if (elements.dialogDownload) {
  elements.dialogDownload.addEventListener('click', () => {
    if (activeDialogCollection) downloadCollection(activeDialogCollection);
  });
}

window.addEventListener('resize', updateFilterPill);

document.addEventListener('keydown', event => {
  if (elements.dialog.open) {
    if (lightboxState && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    }
    return;
  }
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  event.preventDefault();
  elements.search.focus();
});

function closePreview() {
  lightboxState = null;
  activeDialogCollection = null;
  document.body.classList.remove('dialog-open');
  if (typeof elements.dialog.close === 'function') elements.dialog.close();
  else {
    elements.dialog.removeAttribute('open');
    elements.previewContent.replaceChildren();
  }
}

elements.closePreview.addEventListener('click', closePreview);
elements.dialog.addEventListener('click', event => {
  if (event.target === elements.dialog) closePreview();
});
elements.dialog.addEventListener('cancel', event => {
  if (lightboxState) {
    event.preventDefault();
    closeLightbox();
    return;
  }
  document.body.classList.remove('dialog-open');
});
elements.dialog.addEventListener('close', () => {
  if (elements.dialog.open) return;
  lightboxState = null;
  activeDialogCollection = null;
  document.body.classList.remove('dialog-open');
  elements.previewContent.replaceChildren();
});

requestAnimationFrame(() => {
  document.documentElement.classList.add('motion-ready');
  updateFilterPill();
});
document.fonts?.ready?.then(updateFilterPill);
loadCollections();
