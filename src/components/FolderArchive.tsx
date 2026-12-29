"use client";

import { useEffect, useRef } from "react";
import {
  BRANCH,
  REPOSITORY,
  collectionsFromTree,
  encodePath,
  formatFileSize,
  formatFolderDate,
  type FolderCollection,
  type FolderFile,
  type TreeItemInput,
} from "@/lib/folderCatalog";
import { createFolderZip } from "@/lib/folderZip";
import { createGlassFolder, type GlassFolderInstance } from "@/lib/glassFolder";
import { hashString } from "@/lib/folderArt";

const icons = {
  eye: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M2.5 12s3.4-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.4 5.5-9.5 5.5S2.5 12 2.5 12z"></path><circle cx="12" cy="12" r="2.5"></circle></svg>',
  download:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"></path></svg>',
  file: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8l4 4V20H6zM14 3.5v4h4"></path></svg>',
  sun: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2.3M12 19.2v2.3M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"></path></svg>',
  moon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z"></path></svg>',
  arrowLeft: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6"></path></svg>',
  arrowRight: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6"></path></svg>',
  grid: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"></rect></svg>',
  external:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M14 4h6v6M20 4l-9.5 9.5M10 6H5.5A1.5 1.5 0 0 0 4 7.5v11A1.5 1.5 0 0 0 5.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"></path></svg>',
};

const SORT_MODES = [
  { id: "newest", label: "NEWEST FIRST", arrow: "↓", description: "Newest first" },
  { id: "oldest", label: "OLDEST FIRST", arrow: "↑", description: "Oldest first" },
  { id: "images", label: "MOST IMAGES", arrow: "↓", description: "Most images first" },
] as const;

const FOLDER_ART = {
  night: ["ember", "glacier", "dusk", "aurora"],
  day: ["aurora", "verdant", "glacier", "dusk"],
  plain: ["dusk", "aurora", "verdant", "ember"],
} as const;

const nameCollator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function assetUrl(path: string): string {
  return `/api/file/${encodePath(path)}`;
}

function plural(number: number, singular: string, pluralForm = `${singular}s`): string {
  return `${number.toLocaleString("en")} ${number === 1 ? singular : pluralForm}`;
}

function makeElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatReadableFilename(relativePath: string): string {
  const base = relativePath.split("/").pop() || relativePath;
  const withoutExt = base.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .replace(/[-_]+marketing$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const numbered = cleaned.match(/^(\d{1,3})\s+(.*)$/);
  if (numbered && numbered[2]) {
    const rest = numbered[2].charAt(0).toUpperCase() + numbered[2].slice(1);
    return `${numbered[1].padStart(2, "0")} · ${rest}`;
  }
  return cleaned || relativePath;
}

function artForName(name: string, pool: readonly string[]): string {
  return pool[hashString(name) % pool.length];
}

function fileLabel(file: FolderFile) {
  const title = formatReadableFilename(file.relativePath || file.path || "");
  const size = formatFileSize(file.size);
  const first = title.length > 26 ? `${title.slice(0, 25)}…` : title;
  return {
    name: first || title,
    meta: size || (file.isImage ? "image" : "file"),
  };
}

function compareCollections(a: FolderCollection, b: FolderCollection, modeId: string): number {
  if (modeId === "images") {
    if (b.images.length !== a.images.length) return b.images.length - a.images.length;
    if (b.bytes !== a.bytes) return b.bytes - a.bytes;
  }
  if (a.date && b.date && a.date.timestamp !== b.date.timestamp) {
    return modeId === "oldest" ? a.date.timestamp - b.date.timestamp : b.date.timestamp - a.date.timestamp;
  }
  if (a.date && !b.date) return -1;
  if (!a.date && b.date) return 1;
  return nameCollator.compare(a.name, b.name);
}

interface LightboxState {
  previews: FolderFile[];
  index: number;
  lightboxEl: HTMLDivElement;
  gridWrap: HTMLDivElement;
  savedScrollTop: number;
  triggerLink: HTMLAnchorElement;
  stageImg: HTMLImageElement;
  counterEl: HTMLSpanElement;
  captionTitle: HTMLParagraphElement;
  captionPath: HTMLParagraphElement;
  openOriginal: HTMLAnchorElement;
  prevBtn: HTMLButtonElement;
  nextBtn: HTMLButtonElement;
}

export default function FolderArchive({ initialTree }: { initialTree: TreeItemInput[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scopeEl = rootRef.current;
    if (!scopeEl) return;
    const scope: HTMLDivElement = scopeEl;

    document.documentElement.classList.add("has-motion");
    const motionTimer = window.setTimeout(() => document.documentElement.classList.add("motion-ready"), 700);

    const elements = {
      list: scope.querySelector<HTMLDivElement>("#collection-list")!,
      search: scope.querySelector<HTMLInputElement>("#collection-search")!,
      clearSearch: scope.querySelector<HTMLButtonElement>("#clear-search")!,
      searchShortcut: scope.querySelector<HTMLSpanElement>("#search-shortcut")!,
      count: scope.querySelector<HTMLSpanElement>("#collection-count")!,
      visibleCount: scope.querySelector<HTMLSpanElement>("#visible-count")!,
      folderTotal: scope.querySelector<HTMLSpanElement>("#folder-total")!,
      archiveTotals: scope.querySelector<HTMLSpanElement>("#archive-totals")!,
      themeTabs: scope.querySelector<HTMLDivElement>("#theme-tabs")!,
      filterPill: scope.querySelector<HTMLSpanElement>("#filter-pill")!,
      sortToggle: scope.querySelector<HTMLButtonElement>("#sort-toggle")!,
      sortLabel: scope.querySelector<HTMLSpanElement>("#sort-label")!,
      sortArrow: scope.querySelector<HTMLSpanElement>("#sort-arrow")!,
      empty: scope.querySelector<HTMLDivElement>("#empty-state")!,
      resetFilters: scope.querySelector<HTMLButtonElement>("#reset-filters")!,
      syncStatus: scope.querySelector<HTMLDivElement>("#sync-status")!,
      dialog: scope.querySelector<HTMLDialogElement>("#preview-dialog")!,
      closePreview: scope.querySelector<HTMLButtonElement>("#close-preview")!,
      previewKicker: scope.querySelector<HTMLSpanElement>("#preview-kicker")!,
      previewTitle: scope.querySelector<HTMLHeadingElement>("#preview-title")!,
      previewSummary: scope.querySelector<HTMLParagraphElement>("#preview-summary")!,
      previewContent: scope.querySelector<HTMLDivElement>("#preview-content")!,
      dialogSearchWrap: scope.querySelector<HTMLDivElement>("#dialog-search-wrap")!,
      dialogFileSearch: scope.querySelector<HTMLInputElement>("#dialog-file-search")!,
      dialogDownload: scope.querySelector<HTMLButtonElement>("#dialog-download")!,
      dialogDownloadBar: scope.querySelector<HTMLDivElement>("#dialog-download-bar")!,
      dialogProgressFill: scope.querySelector<HTMLSpanElement>("#dialog-progress-fill")!,
      dialogDownloadStatus: scope.querySelector<HTMLParagraphElement>("#dialog-download-status")!,
    };

    let cards: Array<{ collection: FolderCollection; card: HTMLElement; folder: GlassFolderInstance }> = [];
    let activeFilter = "all";
    let sortModeIndex = 0;
    let activeDialogCollection: FolderCollection | null = null;
    let lightboxState: LightboxState | null = null;

    function updateFilterPill() {
      const activeBtn = elements.themeTabs.querySelector<HTMLButtonElement>(".filter-tab.is-active");
      if (!activeBtn) return;
      elements.filterPill.style.width = `${activeBtn.offsetWidth}px`;
      elements.filterPill.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
      elements.filterPill.classList.add("is-ready");
    }

    function setDownloadUiState(
      collection: FolderCollection,
      {
        busy,
        buttonText,
        statusText,
        isError = false,
        progress = null,
        showBar = false,
      }: {
        busy: boolean;
        buttonText?: string;
        statusText: string;
        isError?: boolean;
        progress?: number | null;
        showBar?: boolean;
      },
    ) {
      const cardUi = collection._cardDownloadUi;
      if (cardUi) {
        cardUi.button.disabled = busy;
        const label = cardUi.button.querySelector(".button-label");
        if (label && buttonText) label.textContent = buttonText;
        cardUi.status.classList.toggle("is-error", isError);
        cardUi.status.textContent = statusText;
        cardUi.progressWrap.hidden = !showBar;
        if (progress !== null) {
          cardUi.progressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(3)})`;
        }
      }

      if (activeDialogCollection === collection) {
        elements.dialogDownload.disabled = busy;
        const dialogLabel = elements.dialogDownload.querySelector(".button-label");
        if (dialogLabel) dialogLabel.textContent = busy ? buttonText || "Preparing…" : "Download ZIP";
        elements.dialogDownloadBar.hidden = !showBar && !statusText;
        elements.dialogDownloadStatus.classList.toggle("is-error", isError);
        elements.dialogDownloadStatus.textContent = statusText;
        if (progress !== null) {
          elements.dialogProgressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(3)})`;
        }
      }
    }

    async function downloadCollection(collection: FolderCollection) {
      if (!collection || collection._isDownloading) return;
      collection._isDownloading = true;

      setDownloadUiState(collection, {
        busy: true,
        buttonText: "Preparing…",
        statusText: "Getting your files ready. Keep this page open.",
        progress: 0.04,
        showBar: true,
      });

      try {
        const blob = await createFolderZip(collection, {
          fetchFile: (path, options) => fetch(assetUrl(path), options),
          onProgress(progress) {
            if (progress.phase === "fetch") {
              const ratio = progress.total ? (progress.completed / progress.total) * 0.8 : 0.1;
              setDownloadUiState(collection, {
                busy: true,
                buttonText: "Preparing…",
                statusText: `Gathering files ${progress.completed} of ${progress.total}…`,
                progress: Math.max(0.05, ratio),
                showBar: true,
              });
            } else {
              const ratio = 0.8 + (progress.percent / 100) * 0.2;
              setDownloadUiState(collection, {
                busy: true,
                buttonText: "Packing…",
                statusText: `Packing your folder… ${progress.percent}%`,
                progress: ratio,
                showBar: true,
              });
            }
          },
        });
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `${collection.name.replace(/[<>:"/\\|?*]/g, "_").trim() || "collection"}.zip`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
        setDownloadUiState(collection, {
          busy: false,
          buttonText: "Download",
          statusText: "Your download is ready.",
          progress: 1,
          showBar: false,
        });
      } catch (error) {
        console.error("Folder download failed:", error);
        setDownloadUiState(collection, {
          busy: false,
          buttonText: "Download",
          statusText: "Couldn’t prepare the ZIP. Please try again.",
          isError: true,
          progress: 0,
          showBar: false,
        });
      } finally {
        collection._isDownloading = false;
      }
    }

    function preloadLightboxNeighbors(previews: FolderFile[], index: number) {
      [index - 1, index + 1].forEach((neighbor) => {
        if (neighbor >= 0 && neighbor < previews.length) {
          const img = new Image();
          img.src = assetUrl(previews[neighbor].path);
        }
      });
    }

    function updateLightboxView() {
      if (!lightboxState) return;
      const { previews, index, stageImg, counterEl, captionTitle, captionPath, openOriginal, prevBtn, nextBtn } =
        lightboxState;
      const current = previews[index];
      if (!current) return;
      const url = assetUrl(current.path);
      stageImg.src = url;
      stageImg.alt = formatReadableFilename(current.relativePath);
      counterEl.textContent = `${index + 1} / ${previews.length}`;
      captionTitle.textContent = formatReadableFilename(current.relativePath);
      captionPath.textContent = [current.relativePath, formatFileSize(current.size)].filter(Boolean).join(" · ");
      openOriginal.href = url;
      prevBtn.disabled = previews.length <= 1;
      nextBtn.disabled = previews.length <= 1;
      preloadLightboxNeighbors(previews, index);
    }

    function stepLightbox(delta: number) {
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
      if (activeDialogCollection && activeDialogCollection.files.length > 8) {
        elements.dialogSearchWrap.hidden = false;
      }
      elements.previewContent.scrollTop = savedScrollTop;
      lightboxState = null;
      triggerLink?.focus({ preventScroll: true });
    }

    function openLightbox(
      previews: FolderFile[],
      startIndex: number,
      gridWrap: HTMLDivElement,
      triggerLink: HTMLAnchorElement,
    ) {
      if (!previews.length) return;
      const savedScrollTop = elements.previewContent.scrollTop;
      gridWrap.hidden = true;
      elements.dialogSearchWrap.hidden = true;

      const lightboxEl = makeElement("div", "lightbox-view");
      const bar = makeElement("div", "lightbox-bar");

      const backBtn = makeElement("button", "button button-secondary lightbox-back");
      backBtn.type = "button";
      backBtn.innerHTML = `${icons.grid}<span>All images</span>`;
      backBtn.addEventListener("click", closeLightbox);

      const counterEl = makeElement("span", "lightbox-counter");

      const openOriginal = makeElement("a", "button button-secondary lightbox-original");
      openOriginal.target = "_blank";
      openOriginal.rel = "noopener noreferrer";
      openOriginal.innerHTML = `<span>Open original</span>${icons.external}`;

      bar.append(backBtn, counterEl, openOriginal);

      const stage = makeElement("div", "lightbox-stage");
      const prevBtn = makeElement("button", "icon-button lightbox-nav lightbox-prev");
      prevBtn.type = "button";
      prevBtn.setAttribute("aria-label", "Previous image");
      prevBtn.innerHTML = icons.arrowLeft;
      prevBtn.addEventListener("click", () => stepLightbox(-1));

      const figure = makeElement("div", "lightbox-figure");
      const stageImg = document.createElement("img");
      stageImg.decoding = "async";
      figure.append(stageImg);

      const nextBtn = makeElement("button", "icon-button lightbox-nav lightbox-next");
      nextBtn.type = "button";
      nextBtn.setAttribute("aria-label", "Next image");
      nextBtn.innerHTML = icons.arrowRight;
      nextBtn.addEventListener("click", () => stepLightbox(1));

      stage.append(prevBtn, figure, nextBtn);

      const caption = makeElement("div", "lightbox-caption");
      const captionTitle = makeElement("p", "lightbox-title");
      const captionPath = makeElement("p", "lightbox-sub");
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
      const query = (elements.dialogFileSearch.value || "").trim().toLocaleLowerCase();
      const items = elements.previewContent.querySelectorAll<HTMLElement>("[data-file-search]");
      let visibleCount = 0;
      items.forEach((item) => {
        const match = !query || (item.dataset.fileSearch ?? "").includes(query);
        item.hidden = !match;
        if (match) visibleCount += 1;
      });
      const emptyNote = elements.previewContent.querySelector<HTMLElement>(".dialog-filter-empty");
      if (emptyNote) emptyNote.hidden = visibleCount !== 0;
    }

    function openPreviewFile(collection: FolderCollection, index: number) {
      if (activeDialogCollection !== collection) return;
      const links = elements.previewContent.querySelectorAll<HTMLAnchorElement>(".preview-file");
      links[index]?.click();
    }

    function openPreview(collection: FolderCollection) {
      if (lightboxState) lightboxState = null;
      activeDialogCollection = collection;

      const theme = collection.theme || "plain";
      const batchLabel = theme === "day" ? "DAY BATCH" : theme === "night" ? "NIGHT BATCH" : "FOLDER PREVIEW";
      elements.previewKicker.textContent = `FOLDER PREVIEW · ${batchLabel}`;
      elements.previewTitle.textContent = collection.name;
      elements.previewSummary.textContent = [
        formatFolderDate(collection.date),
        plural(collection.images.length, "image"),
        plural(collection.files.length, "file"),
        formatFileSize(collection.bytes),
      ]
        .filter(Boolean)
        .join(" · ");

      elements.dialogFileSearch.value = "";
      elements.dialogSearchWrap.hidden = collection.files.length <= 8;
      elements.dialogDownloadBar.hidden = true;
      elements.dialogDownloadStatus.textContent = "";
      elements.dialogDownloadStatus.classList.remove("is-error");

      elements.previewContent.replaceChildren();
      const gridWrap = makeElement("div", "dialog-grid-wrap");

      if (collection.previews.length) {
        const gallery = makeElement("div", "preview-gallery");
        collection.previews.forEach((file, index) => {
          const link = makeElement("a", "preview-file");
          link.href = assetUrl(file.path);
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.dataset.fileSearch = `${file.relativePath} ${formatReadableFilename(file.relativePath)}`.toLocaleLowerCase();
          link.setAttribute("aria-label", `Inspect ${file.relativePath}`);

          const imgFrame = makeElement("span", "preview-file-frame");
          const image = document.createElement("img");
          image.src = assetUrl(file.path);
          image.alt = "";
          image.loading = "lazy";
          image.decoding = "async";
          imgFrame.append(image);

          const name = makeElement("span", "preview-filename", formatReadableFilename(file.relativePath));
          name.title = file.relativePath;
          link.append(imgFrame, name);

          link.addEventListener("click", (event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            openLightbox(collection.previews, index, gridWrap, link);
          });

          gallery.append(link);
        });
        gridWrap.append(gallery);
      }

      const otherFiles = collection.files.filter((file) => !file.isPreviewable);
      if (otherFiles.length) {
        const section = makeElement("section", "other-files");
        section.append(makeElement("h3", "", "OTHER FILES"));
        const list = makeElement("div", "other-files-list");
        otherFiles.forEach((file) => {
          const link = makeElement("a", "other-file");
          link.href = assetUrl(file.path);
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.dataset.fileSearch = file.relativePath.toLocaleLowerCase();
          link.innerHTML = icons.file;
          link.append(makeElement("span", "", file.relativePath));
          const sizeText = formatFileSize(file.size);
          if (sizeText) link.append(makeElement("span", "other-file-size", sizeText));
          list.append(link);
        });
        section.append(list);
        gridWrap.append(section);
      }

      const filterEmpty = makeElement("p", "dialog-filter-empty", "No files in this folder match your filter.");
      filterEmpty.hidden = true;
      gridWrap.append(filterEmpty);

      elements.previewContent.append(gridWrap);

      document.body.classList.add("dialog-open");
      if (typeof elements.dialog.showModal === "function") elements.dialog.showModal();
      else elements.dialog.setAttribute("open", "");
      elements.closePreview.focus({ preventScroll: true });
    }

    function makeCard(collection: FolderCollection, index: number) {
      const theme = collection.theme || "plain";
      const pool = FOLDER_ART[theme] || FOLDER_ART.plain;
      const imageCount = collection.images.length;
      const previewFiles = collection.previews.slice();
      const dateLabel = formatFolderDate(collection.date);

      const card = makeElement("article", `collection-card card-theme-${theme} glass-card`);
      card.dataset.theme = theme;
      card.dataset.search = `${collection.name} ${dateLabel} ${theme}`.toLocaleLowerCase();
      card.dataset.collection = collection.name;
      card.style.setProperty("--card-index", String(Math.min(index, 11)));

      const heading = makeElement("div", "card-heading");
      const headingText = makeElement("div", "card-heading-text");
      const title = makeElement("h2", "card-title", collection.name);
      title.title = collection.name;
      headingText.append(title);
      if (theme === "day" || theme === "night") {
        const badge = makeElement("span", `theme-badge theme-badge-${theme}`);
        badge.innerHTML = `${theme === "day" ? icons.sun : icons.moon}<span>${theme === "day" ? "Day" : "Night"}</span>`;
        heading.append(headingText, badge);
      } else {
        heading.append(headingText);
      }

      const folder = createGlassFolder({
        label: dateLabel,
        meta: plural(imageCount || collection.files.length, "image"),
        tone: theme === "night" ? "dark" : "light",
        art: artForName(collection.name, pool),
        seed: hashString(collection.name) % 997,
        labelPlacement: theme === "night" ? "top-right" : "top-left",
        action: "more",
        defaultOpen: false,
        files: previewFiles.map((file) => ({
          ...fileLabel(file),
          path: file.path,
          art: artForName(file.relativePath || file.path || "", pool),
        })),
        menu: [
          { label: "Preview images", onSelect: () => openPreview(collection) },
          { label: "Download ZIP", onSelect: () => downloadCollection(collection) },
          {
            label: "Open folder on GitHub",
            onSelect: () =>
              window.open(
                `https://github.com/${REPOSITORY}/tree/${encodeURIComponent(BRANCH)}/${encodePath(collection.name)}`,
                "_blank",
                "noopener,noreferrer",
              ),
          },
        ],
        onFileSelect: (file) => {
          const at = previewFiles.findIndex((item) => item.path === file.path);
          openPreview(collection);
          if (at >= 0) requestAnimationFrame(() => openPreviewFile(collection, at));
        },
      });

      const stage = makeElement("div", "card-folder");
      stage.append(folder.root);

      const bottom = makeElement("div", "card-bottom");
      const meta = makeElement("div", "card-meta");
      meta.append(
        makeElement("span", "card-date", plural(imageCount, "image")),
        makeElement(
          "span",
          "card-file-count",
          [plural(collection.files.length, "file"), formatFileSize(collection.bytes)].filter(Boolean).join(" · "),
        ),
      );
      const actions = makeElement("div", "card-actions");
      const preview = makeElement("button", "button button-secondary");
      preview.type = "button";
      preview.innerHTML = `${icons.eye}<span>Preview</span>`;
      preview.append(makeElement("span", "visually-hidden", ` ${collection.name}`));
      preview.addEventListener("click", () => openPreview(collection));

      const download = makeElement("button", "button button-primary download-button");
      download.type = "button";
      download.innerHTML = `${icons.download}<span class="button-label">Download</span>`;
      download.append(makeElement("span", "visually-hidden", ` folder ${collection.name} as a ZIP`));

      const progressWrap = makeElement("div", "card-progress-wrap");
      progressWrap.hidden = true;
      const progressBar = makeElement("div", "download-progress");
      progressBar.setAttribute("aria-hidden", "true");
      const progressFill = makeElement("span", "download-progress-fill");
      progressBar.append(progressFill);
      progressWrap.append(progressBar);

      const status = makeElement("p", "download-status");
      status.setAttribute("role", "status");

      collection._cardDownloadUi = { button: download, status, progressWrap, progressFill };

      download.addEventListener("click", () => downloadCollection(collection));
      actions.append(preview, download);
      bottom.append(meta, actions, progressWrap, status);

      if (!collection.previews.length) {
        const empty = makeElement(
          "p",
          "card-note",
          "No image previews in this folder. Download it to see every file.",
        );
        bottom.insertBefore(empty, meta);
      }
      card.append(heading, stage, bottom);
      return { card, folder };
    }

    function applyFiltersAndSort({ reorder = false } = {}) {
      const query = elements.search.value.trim().toLocaleLowerCase();
      elements.clearSearch.hidden = query.length === 0;
      elements.searchShortcut.hidden = query.length > 0 || document.activeElement === elements.search;

      if (reorder && cards.length > 1) {
        const mode = SORT_MODES[sortModeIndex];
        cards.sort((a, b) => compareCollections(a.collection, b.collection, mode.id));
        cards.forEach(({ card }, idx) => {
          card.style.setProperty("--card-index", String(Math.min(idx, 11)));
          elements.list.append(card);
        });
      }

      let visible = 0;
      for (const { card, collection } of cards) {
        const matchesTheme = activeFilter === "all" || (collection.theme || "plain") === activeFilter;
        const matchesSearch = !query || (card.dataset.search ?? "").includes(query);
        const show = matchesTheme && matchesSearch;
        card.hidden = !show;
        if (show) visible += 1;
      }

      elements.empty.hidden = visible !== 0 || cards.length === 0;

      if (query) elements.count.textContent = "SEARCH RESULTS";
      else if (activeFilter === "day") elements.count.textContent = "DAY FOLDERS";
      else if (activeFilter === "night") elements.count.textContent = "NIGHT FOLDERS";
      else elements.count.textContent = "ALL FOLDERS";

      elements.visibleCount.textContent = `/ ${String(visible).padStart(2, "0")}`;
    }

    function updateArchiveSummary(collections: FolderCollection[]) {
      if (!collections.length) {
        elements.archiveTotals.textContent = "0 folders";
        return;
      }
      const totalImages = collections.reduce((sum, item) => sum + item.images.length, 0);
      const totalBytes = collections.reduce((sum, item) => sum + item.bytes, 0);
      elements.archiveTotals.textContent = [
        plural(collections.length, "folder"),
        plural(totalImages, "image"),
        formatFileSize(totalBytes),
      ]
        .filter(Boolean)
        .join(" · ");

      const counts: Record<string, number> = {
        all: collections.length,
        day: collections.filter((item) => item.theme === "day").length,
        night: collections.filter((item) => item.theme === "night").length,
      };
      scope.querySelectorAll<HTMLElement>("[data-count-for]").forEach((node) => {
        const key = node.dataset.countFor;
        if (key && counts[key] !== undefined) node.textContent = String(counts[key]);
      });
      requestAnimationFrame(updateFilterPill);
    }

    function renderCollections(collections: FolderCollection[]) {
      cards.forEach(({ folder }) => folder.destroy());
      elements.folderTotal.textContent = String(collections.length).padStart(2, "0");
      elements.folderTotal.setAttribute("aria-label", plural(collections.length, "folder"));
      updateArchiveSummary(collections);

      elements.list.replaceChildren();
      cards = collections.map((collection, index) => {
        const { card, folder } = makeCard(collection, index);
        return { collection, card, folder };
      });
      const mode = SORT_MODES[sortModeIndex];
      cards.sort((a, b) => compareCollections(a.collection, b.collection, mode.id));
      cards.forEach(({ card }) => elements.list.append(card));

      elements.list.setAttribute("aria-busy", "false");
      elements.list.classList.add("is-loaded");

      if (!collections.length) {
        elements.list.append(makeElement("div", "list-empty-state", "No folders yet."));
      }
      applyFiltersAndSort();
    }

    async function refreshFromApi() {
      elements.syncStatus.hidden = true;
      try {
        const res = await fetch("/api/tree", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { tree?: TreeItemInput[] };
        if (!Array.isArray(data.tree)) throw new Error("Invalid tree");
        renderCollections(collectionsFromTree(data.tree));
      } catch {
        elements.syncStatus.replaceChildren(document.createTextNode("Couldn’t refresh folders."));
        const retry = makeElement("button", "", "Try again");
        retry.type = "button";
        retry.addEventListener("click", refreshFromApi, { once: true });
        elements.syncStatus.append(retry);
        elements.syncStatus.hidden = false;
      }
    }

    const onSearchInput = () => applyFiltersAndSort();
    const onSearchFocus = () => {
      elements.searchShortcut.hidden = true;
    };
    const onSearchBlur = () => {
      elements.searchShortcut.hidden = elements.search.value.trim().length > 0;
    };
    const onSearchKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && elements.search.value) {
        event.preventDefault();
        elements.search.value = "";
        applyFiltersAndSort();
      }
    };
    const onClearClick = () => {
      elements.search.value = "";
      applyFiltersAndSort();
      elements.search.focus();
    };
    const onTabsClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest<HTMLButtonElement>(".filter-tab");
      if (!button) return;
      const nextFilter = button.dataset.filter || "all";
      if (nextFilter === activeFilter) return;
      activeFilter = nextFilter;
      elements.themeTabs.querySelectorAll(".filter-tab").forEach((tab) => {
        const isCurrent = tab === button;
        tab.classList.toggle("is-active", isCurrent);
        tab.setAttribute("aria-pressed", String(isCurrent));
      });
      updateFilterPill();
      applyFiltersAndSort();
    };
    const onSortClick = () => {
      sortModeIndex = (sortModeIndex + 1) % SORT_MODES.length;
      const mode = SORT_MODES[sortModeIndex];
      elements.sortLabel.textContent = mode.label;
      elements.sortArrow.textContent = mode.arrow;
      elements.sortToggle.setAttribute("aria-label", `Sort order: ${mode.description}. Activate to change sort order.`);
      applyFiltersAndSort({ reorder: true });
    };
    const onResetClick = () => {
      elements.search.value = "";
      activeFilter = "all";
      elements.themeTabs.querySelectorAll(".filter-tab").forEach((tab) => {
        const isAll = (tab as HTMLElement).dataset.filter === "all";
        tab.classList.toggle("is-active", isAll);
        tab.setAttribute("aria-pressed", String(isAll));
      });
      updateFilterPill();
      applyFiltersAndSort();
    };
    const onDialogDownloadClick = () => {
      if (activeDialogCollection) downloadCollection(activeDialogCollection);
    };
    const onDocKeyDown = (event: KeyboardEvent) => {
      if (elements.dialog.open) {
        if (lightboxState && !event.ctrlKey && !event.metaKey && !event.altKey) {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            stepLightbox(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            stepLightbox(1);
          }
        }
        return;
      }
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return;
      }
      event.preventDefault();
      elements.search.focus();
    };
    const closePreview = () => {
      lightboxState = null;
      activeDialogCollection = null;
      document.body.classList.remove("dialog-open");
      if (typeof elements.dialog.close === "function") elements.dialog.close();
      else {
        elements.dialog.removeAttribute("open");
        elements.previewContent.replaceChildren();
      }
    };
    const onDialogClick = (event: MouseEvent) => {
      if (event.target === elements.dialog) closePreview();
    };
    const onDialogCancel = (event: Event) => {
      if (lightboxState) {
        event.preventDefault();
        closeLightbox();
        return;
      }
      document.body.classList.remove("dialog-open");
    };
    const onDialogClose = () => {
      if (elements.dialog.open) return;
      lightboxState = null;
      activeDialogCollection = null;
      document.body.classList.remove("dialog-open");
      elements.previewContent.replaceChildren();
    };

    elements.search.addEventListener("input", onSearchInput);
    elements.search.addEventListener("focus", onSearchFocus);
    elements.search.addEventListener("blur", onSearchBlur);
    elements.search.addEventListener("keydown", onSearchKey);
    elements.clearSearch.addEventListener("click", onClearClick);
    elements.themeTabs.addEventListener("click", onTabsClick);
    elements.sortToggle.addEventListener("click", onSortClick);
    elements.resetFilters.addEventListener("click", onResetClick);
    elements.dialogFileSearch.addEventListener("input", applyDialogFileFilter);
    elements.dialogDownload.addEventListener("click", onDialogDownloadClick);
    elements.closePreview.addEventListener("click", closePreview);
    elements.dialog.addEventListener("click", onDialogClick);
    elements.dialog.addEventListener("cancel", onDialogCancel);
    elements.dialog.addEventListener("close", onDialogClose);
    window.addEventListener("resize", updateFilterPill);
    document.addEventListener("keydown", onDocKeyDown);

    requestAnimationFrame(() => {
      document.documentElement.classList.add("motion-ready");
      updateFilterPill();
    });
    document.fonts?.ready?.then(updateFilterPill);

    renderCollections(collectionsFromTree(initialTree));

    return () => {
      window.clearTimeout(motionTimer);
      cards.forEach(({ folder }) => folder.destroy());
      elements.search.removeEventListener("input", onSearchInput);
      elements.search.removeEventListener("focus", onSearchFocus);
      elements.search.removeEventListener("blur", onSearchBlur);
      elements.search.removeEventListener("keydown", onSearchKey);
      elements.clearSearch.removeEventListener("click", onClearClick);
      elements.themeTabs.removeEventListener("click", onTabsClick);
      elements.sortToggle.removeEventListener("click", onSortClick);
      elements.resetFilters.removeEventListener("click", onResetClick);
      elements.dialogFileSearch.removeEventListener("input", applyDialogFileFilter);
      elements.dialogDownload.removeEventListener("click", onDialogDownloadClick);
      elements.closePreview.removeEventListener("click", closePreview);
      elements.dialog.removeEventListener("click", onDialogClick);
      elements.dialog.removeEventListener("cancel", onDialogCancel);
      elements.dialog.removeEventListener("close", onDialogClose);
      window.removeEventListener("resize", updateFilterPill);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [initialTree]);

  return (
    <div ref={rootRef}>
      <a className="skip-link" href="#collection-list">
        Skip to collections
      </a>

      <main className="archive" id="collections">
        <div className="archive-shell">
          <header className="archive-header" data-enter="">
            <div className="archive-eyebrow">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3.5 6.5h6l2 2h9v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
                </svg>
              </span>
              <span className="brand-name">Book Storage</span>
              <span className="eyebrow-sep" aria-hidden="true">
                ·
              </span>
              <span id="archive-totals" className="archive-totals">
                Loading archive…
              </span>
            </div>

            <div className="folder-toolbar">
              <div className="folder-heading-block">
                <div className="folder-heading">
                  <h1>Your library</h1>
                  <span id="folder-total" className="folder-total" aria-label="Loading folder count">
                    …
                  </span>
                </div>
                <div className="hero-downloads">
                  <a
                    className="button button-primary hero-download"
                    href="/api/download/30th-december-day"
                    download="30th-december-day.zip"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                      <path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3" />
                    </svg>
                    <span className="button-label">Download 30th december Day</span>
                  </a>
                  <a
                    className="button button-secondary hero-download"
                    href="/api/download/30th-december-night"
                    download="30th-december-night.zip"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                      <path d="M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z" />
                    </svg>
                    <span className="button-label">Download 30th december Night</span>
                  </a>
                </div>
              </div>

              <div className="search-box">
                <svg className="search-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <label className="visually-hidden" htmlFor="collection-search">
                  Search folders
                </label>
                <input id="collection-search" type="search" placeholder="Search folders or dates…" autoComplete="off" />
                <button id="clear-search" className="search-clear" type="button" aria-label="Clear search" hidden>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path d="M7 7l10 10M17 7 7 17" />
                  </svg>
                </button>
                <span id="search-shortcut" className="search-shortcut" aria-hidden="true">
                  /
                </span>
              </div>
            </div>
          </header>

          <div className="listing-meta">
            <div className="listing-meta-left">
              <div id="theme-tabs" className="filter-tabs" role="group" aria-label="Filter folders by batch">
                <span id="filter-pill" className="filter-pill" aria-hidden="true" />
                <button className="filter-tab is-active" type="button" data-filter="all" aria-pressed="true">
                  <span>All</span>
                  <span className="filter-tab-count" data-count-for="all" />
                </button>
                <button className="filter-tab" type="button" data-filter="day" aria-pressed="false">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="4.2" />
                    <path d="M12 2.5v2.3M12 19.2v2.3M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
                  </svg>
                  <span>Day</span>
                  <span className="filter-tab-count" data-count-for="day" />
                </button>
                <button className="filter-tab" type="button" data-filter="night" aria-pressed="false">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path d="M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z" />
                  </svg>
                  <span>Night</span>
                  <span className="filter-tab-count" data-count-for="night" />
                </button>
              </div>

              <p className="listing-count">
                <span id="collection-count">ALL FOLDERS</span>{" "}
                <span id="visible-count" className="visible-count" />
              </p>
            </div>

            <div className="listing-meta-right">
              <span className="listing-hint" aria-hidden="true">
                HOVER TO LEAN · OPEN TO FAN
              </span>
              <button
                id="sort-toggle"
                className="order-button"
                type="button"
                aria-label="Sort order: Newest first. Activate to change sort order."
              >
                <span id="sort-label">NEWEST FIRST</span>
                <span id="sort-arrow" className="order-arrow" aria-hidden="true">
                  ↓
                </span>
              </button>
            </div>
          </div>

          <div id="sync-status" className="sync-status" role="status" hidden />

          <div id="collection-list" className="collection-grid" aria-live="polite" aria-busy="true">
            <div className="initial-loader" role="status" aria-live="polite" aria-label="Loading folders">
              <span className="initial-loader-spinner" aria-hidden="true" />
              <span className="initial-loader-label">Loading your library</span>
              <span className="initial-loader-track" aria-hidden="true">
                <span />
              </span>
            </div>
          </div>

          <div id="empty-state" className="empty-state" hidden>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M3.5 6.5h6l2 2h9v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
            </svg>
            <h2>No matching folders</h2>
            <p>Try a different search term or reset the active batch filter.</p>
            <button id="reset-filters" className="button button-secondary empty-reset" type="button">
              Show all folders
            </button>
          </div>

          <noscript>
            <p className="noscript">
              Enable JavaScript to browse and download folders, or{" "}
              <a href="https://github.com/owaiskhan-ash/Storage-Books/tree/main">view them on GitHub</a>.
            </p>
          </noscript>
        </div>
      </main>

      <dialog id="preview-dialog" className="preview-dialog" aria-labelledby="preview-title">
        <div className="dialog-frame">
          <div className="dialog-heading">
            <div className="dialog-title-group">
              <span id="preview-kicker" className="dialog-kicker">
                FOLDER PREVIEW
              </span>
              <h2 id="preview-title">Folder contents</h2>
              <p id="preview-summary" />
            </div>

            <div className="dialog-controls">
              <div id="dialog-search-wrap" className="dialog-search" hidden>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <label className="visually-hidden" htmlFor="dialog-file-search">
                  Filter files in this folder
                </label>
                <input id="dialog-file-search" type="search" placeholder="Filter titles…" autoComplete="off" />
              </div>
              <button id="dialog-download" className="button button-primary dialog-download-btn" type="button">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3" />
                </svg>
                <span className="button-label">Download ZIP</span>
              </button>
              <button id="close-preview" className="icon-button dialog-close" type="button" aria-label="Close preview">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>

          <div id="dialog-download-bar" className="dialog-download-bar" hidden>
            <div className="download-progress" aria-hidden="true">
              <span id="dialog-progress-fill" className="download-progress-fill" />
            </div>
            <p id="dialog-download-status" className="dialog-download-status" role="status" />
          </div>

          <div id="preview-content" className="dialog-content" />
        </div>
      </dialog>
    </div>
  );
}
