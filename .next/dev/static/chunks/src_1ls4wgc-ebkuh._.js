(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/FolderArchive.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>FolderArchive
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/folderCatalog.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderZip$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/folderZip.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$glassFolder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/lib/glassFolder.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/folderArt.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
const icons = {
    eye: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M2.5 12s3.4-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.4 5.5-9.5 5.5S2.5 12 2.5 12z"></path><circle cx="12" cy="12" r="2.5"></circle></svg>',
    download: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"></path></svg>',
    file: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8l4 4V20H6zM14 3.5v4h4"></path></svg>',
    sun: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2.3M12 19.2v2.3M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"></path></svg>',
    moon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z"></path></svg>',
    arrowLeft: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6"></path></svg>',
    arrowRight: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6"></path></svg>',
    grid: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"></rect></svg>',
    external: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M14 4h6v6M20 4l-9.5 9.5M10 6H5.5A1.5 1.5 0 0 0 4 7.5v11A1.5 1.5 0 0 0 5.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"></path></svg>'
};
const SORT_MODES = [
    {
        id: "newest",
        label: "NEWEST FIRST",
        arrow: "↓",
        description: "Newest first"
    },
    {
        id: "oldest",
        label: "OLDEST FIRST",
        arrow: "↑",
        description: "Oldest first"
    },
    {
        id: "images",
        label: "MOST IMAGES",
        arrow: "↓",
        description: "Most images first"
    }
];
const FOLDER_ART = {
    night: [
        "ember",
        "glacier",
        "dusk",
        "aurora"
    ],
    day: [
        "aurora",
        "verdant",
        "glacier",
        "dusk"
    ],
    plain: [
        "dusk",
        "aurora",
        "verdant",
        "ember"
    ]
};
const nameCollator = new Intl.Collator("en", {
    numeric: true,
    sensitivity: "base"
});
function assetUrl(path) {
    return `/api/file/${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encodePath"])(path)}`;
}
function plural(number, singular, pluralForm = `${singular}s`) {
    return `${number.toLocaleString("en")} ${number === 1 ? singular : pluralForm}`;
}
function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}
function formatReadableFilename(relativePath) {
    const base = relativePath.split("/").pop() || relativePath;
    const withoutExt = base.replace(/\.[^.]+$/, "");
    const cleaned = withoutExt.replace(/[-_]+marketing$/i, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    const numbered = cleaned.match(/^(\d{1,3})\s+(.*)$/);
    if (numbered && numbered[2]) {
        const rest = numbered[2].charAt(0).toUpperCase() + numbered[2].slice(1);
        return `${numbered[1].padStart(2, "0")} · ${rest}`;
    }
    return cleaned || relativePath;
}
function artForName(name, pool) {
    return pool[(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hashString"])(name) % pool.length];
}
function fileLabel(file) {
    const title = formatReadableFilename(file.relativePath || file.path || "");
    const size = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(file.size);
    const first = title.length > 26 ? `${title.slice(0, 25)}…` : title;
    return {
        name: first || title,
        meta: size || (file.isImage ? "image" : "file")
    };
}
function compareCollections(a, b, modeId) {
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
function FolderArchive({ initialTree }) {
    _s();
    const rootRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "FolderArchive.useEffect": ()=>{
            const scopeEl = rootRef.current;
            if (!scopeEl) return;
            const scope = scopeEl;
            document.documentElement.classList.add("has-motion");
            const motionTimer = window.setTimeout({
                "FolderArchive.useEffect.motionTimer": ()=>document.documentElement.classList.add("motion-ready")
            }["FolderArchive.useEffect.motionTimer"], 700);
            const elements = {
                list: scope.querySelector("#collection-list"),
                search: scope.querySelector("#collection-search"),
                clearSearch: scope.querySelector("#clear-search"),
                searchShortcut: scope.querySelector("#search-shortcut"),
                count: scope.querySelector("#collection-count"),
                visibleCount: scope.querySelector("#visible-count"),
                folderTotal: scope.querySelector("#folder-total"),
                archiveTotals: scope.querySelector("#archive-totals"),
                themeTabs: scope.querySelector("#theme-tabs"),
                filterPill: scope.querySelector("#filter-pill"),
                sortToggle: scope.querySelector("#sort-toggle"),
                sortLabel: scope.querySelector("#sort-label"),
                sortArrow: scope.querySelector("#sort-arrow"),
                empty: scope.querySelector("#empty-state"),
                resetFilters: scope.querySelector("#reset-filters"),
                syncStatus: scope.querySelector("#sync-status"),
                dialog: scope.querySelector("#preview-dialog"),
                closePreview: scope.querySelector("#close-preview"),
                previewKicker: scope.querySelector("#preview-kicker"),
                previewTitle: scope.querySelector("#preview-title"),
                previewSummary: scope.querySelector("#preview-summary"),
                previewContent: scope.querySelector("#preview-content"),
                dialogSearchWrap: scope.querySelector("#dialog-search-wrap"),
                dialogFileSearch: scope.querySelector("#dialog-file-search"),
                dialogDownload: scope.querySelector("#dialog-download"),
                dialogDownloadBar: scope.querySelector("#dialog-download-bar"),
                dialogProgressFill: scope.querySelector("#dialog-progress-fill"),
                dialogDownloadStatus: scope.querySelector("#dialog-download-status")
            };
            let cards = [];
            let activeFilter = "all";
            let sortModeIndex = 0;
            let activeDialogCollection = null;
            let lightboxState = null;
            function updateFilterPill() {
                const activeBtn = elements.themeTabs.querySelector(".filter-tab.is-active");
                if (!activeBtn) return;
                elements.filterPill.style.width = `${activeBtn.offsetWidth}px`;
                elements.filterPill.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
                elements.filterPill.classList.add("is-ready");
            }
            function setDownloadUiState(collection, { busy, buttonText, statusText, isError = false, progress = null, showBar = false }) {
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
            async function downloadCollection(collection) {
                if (!collection || collection._isDownloading) return;
                collection._isDownloading = true;
                setDownloadUiState(collection, {
                    busy: true,
                    buttonText: "Preparing…",
                    statusText: "Getting your files ready. Keep this page open.",
                    progress: 0.04,
                    showBar: true
                });
                try {
                    const blob = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderZip$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createFolderZip"])(collection, {
                        fetchFile: {
                            "FolderArchive.useEffect.downloadCollection": (path, options)=>fetch(assetUrl(path), options)
                        }["FolderArchive.useEffect.downloadCollection"],
                        onProgress (progress) {
                            if (progress.phase === "fetch") {
                                const ratio = progress.total ? progress.completed / progress.total * 0.8 : 0.1;
                                setDownloadUiState(collection, {
                                    busy: true,
                                    buttonText: "Preparing…",
                                    statusText: `Gathering files ${progress.completed} of ${progress.total}…`,
                                    progress: Math.max(0.05, ratio),
                                    showBar: true
                                });
                            } else {
                                const ratio = 0.8 + progress.percent / 100 * 0.2;
                                setDownloadUiState(collection, {
                                    busy: true,
                                    buttonText: "Packing…",
                                    statusText: `Packing your folder… ${progress.percent}%`,
                                    progress: ratio,
                                    showBar: true
                                });
                            }
                        }
                    });
                    const objectUrl = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = objectUrl;
                    link.download = `${collection.name.replace(/[<>:"/\\|?*]/g, "_").trim() || "collection"}.zip`;
                    document.body.append(link);
                    link.click();
                    link.remove();
                    setTimeout({
                        "FolderArchive.useEffect.downloadCollection": ()=>URL.revokeObjectURL(objectUrl)
                    }["FolderArchive.useEffect.downloadCollection"], 60_000);
                    setDownloadUiState(collection, {
                        busy: false,
                        buttonText: "Download",
                        statusText: "Your download is ready.",
                        progress: 1,
                        showBar: false
                    });
                } catch (error) {
                    console.error("Folder download failed:", error);
                    setDownloadUiState(collection, {
                        busy: false,
                        buttonText: "Download",
                        statusText: "Couldn’t prepare the ZIP. Please try again.",
                        isError: true,
                        progress: 0,
                        showBar: false
                    });
                } finally{
                    collection._isDownloading = false;
                }
            }
            function preloadLightboxNeighbors(previews, index) {
                [
                    index - 1,
                    index + 1
                ].forEach({
                    "FolderArchive.useEffect.preloadLightboxNeighbors": (neighbor)=>{
                        if (neighbor >= 0 && neighbor < previews.length) {
                            const img = new Image();
                            img.src = assetUrl(previews[neighbor].path);
                        }
                    }
                }["FolderArchive.useEffect.preloadLightboxNeighbors"]);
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
                captionPath.textContent = [
                    current.relativePath,
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(current.size)
                ].filter(Boolean).join(" · ");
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
                if (activeDialogCollection && activeDialogCollection.files.length > 8) {
                    elements.dialogSearchWrap.hidden = false;
                }
                elements.previewContent.scrollTop = savedScrollTop;
                lightboxState = null;
                triggerLink?.focus({
                    preventScroll: true
                });
            }
            function openLightbox(previews, startIndex, gridWrap, triggerLink) {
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
                prevBtn.addEventListener("click", {
                    "FolderArchive.useEffect.openLightbox": ()=>stepLightbox(-1)
                }["FolderArchive.useEffect.openLightbox"]);
                const figure = makeElement("div", "lightbox-figure");
                const stageImg = document.createElement("img");
                stageImg.decoding = "async";
                figure.append(stageImg);
                const nextBtn = makeElement("button", "icon-button lightbox-nav lightbox-next");
                nextBtn.type = "button";
                nextBtn.setAttribute("aria-label", "Next image");
                nextBtn.innerHTML = icons.arrowRight;
                nextBtn.addEventListener("click", {
                    "FolderArchive.useEffect.openLightbox": ()=>stepLightbox(1)
                }["FolderArchive.useEffect.openLightbox"]);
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
                    nextBtn
                };
                updateLightboxView();
                nextBtn.focus({
                    preventScroll: true
                });
            }
            function applyDialogFileFilter() {
                const query = (elements.dialogFileSearch.value || "").trim().toLocaleLowerCase();
                const items = elements.previewContent.querySelectorAll("[data-file-search]");
                let visibleCount = 0;
                items.forEach({
                    "FolderArchive.useEffect.applyDialogFileFilter": (item)=>{
                        const match = !query || (item.dataset.fileSearch ?? "").includes(query);
                        item.hidden = !match;
                        if (match) visibleCount += 1;
                    }
                }["FolderArchive.useEffect.applyDialogFileFilter"]);
                const emptyNote = elements.previewContent.querySelector(".dialog-filter-empty");
                if (emptyNote) emptyNote.hidden = visibleCount !== 0;
            }
            function openPreviewFile(collection, index) {
                if (activeDialogCollection !== collection) return;
                const links = elements.previewContent.querySelectorAll(".preview-file");
                links[index]?.click();
            }
            function openPreview(collection) {
                if (lightboxState) lightboxState = null;
                activeDialogCollection = collection;
                const theme = collection.theme || "plain";
                const batchLabel = theme === "day" ? "DAY BATCH" : theme === "night" ? "NIGHT BATCH" : "FOLDER PREVIEW";
                elements.previewKicker.textContent = `FOLDER PREVIEW · ${batchLabel}`;
                elements.previewTitle.textContent = collection.name;
                elements.previewSummary.textContent = [
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFolderDate"])(collection.date),
                    plural(collection.images.length, "image"),
                    plural(collection.files.length, "file"),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(collection.bytes)
                ].filter(Boolean).join(" · ");
                elements.dialogFileSearch.value = "";
                elements.dialogSearchWrap.hidden = collection.files.length <= 8;
                elements.dialogDownloadBar.hidden = true;
                elements.dialogDownloadStatus.textContent = "";
                elements.dialogDownloadStatus.classList.remove("is-error");
                elements.previewContent.replaceChildren();
                const gridWrap = makeElement("div", "dialog-grid-wrap");
                if (collection.previews.length) {
                    const gallery = makeElement("div", "preview-gallery");
                    collection.previews.forEach({
                        "FolderArchive.useEffect.openPreview": (file, index)=>{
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
                            link.addEventListener("click", {
                                "FolderArchive.useEffect.openPreview": (event)=>{
                                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                                    event.preventDefault();
                                    openLightbox(collection.previews, index, gridWrap, link);
                                }
                            }["FolderArchive.useEffect.openPreview"]);
                            gallery.append(link);
                        }
                    }["FolderArchive.useEffect.openPreview"]);
                    gridWrap.append(gallery);
                }
                const otherFiles = collection.files.filter({
                    "FolderArchive.useEffect.openPreview.otherFiles": (file)=>!file.isPreviewable
                }["FolderArchive.useEffect.openPreview.otherFiles"]);
                if (otherFiles.length) {
                    const section = makeElement("section", "other-files");
                    section.append(makeElement("h3", "", "OTHER FILES"));
                    const list = makeElement("div", "other-files-list");
                    otherFiles.forEach({
                        "FolderArchive.useEffect.openPreview": (file)=>{
                            const link = makeElement("a", "other-file");
                            link.href = assetUrl(file.path);
                            link.target = "_blank";
                            link.rel = "noopener noreferrer";
                            link.dataset.fileSearch = file.relativePath.toLocaleLowerCase();
                            link.innerHTML = icons.file;
                            link.append(makeElement("span", "", file.relativePath));
                            const sizeText = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(file.size);
                            if (sizeText) link.append(makeElement("span", "other-file-size", sizeText));
                            list.append(link);
                        }
                    }["FolderArchive.useEffect.openPreview"]);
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
                elements.closePreview.focus({
                    preventScroll: true
                });
            }
            function makeCard(collection, index) {
                const theme = collection.theme || "plain";
                const pool = FOLDER_ART[theme] || FOLDER_ART.plain;
                const imageCount = collection.images.length;
                const previewFiles = collection.previews.slice();
                const dateLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFolderDate"])(collection.date);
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
                const folder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$glassFolder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createGlassFolder"])({
                    label: dateLabel,
                    meta: plural(imageCount || collection.files.length, "image"),
                    tone: theme === "night" ? "dark" : "light",
                    art: artForName(collection.name, pool),
                    seed: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hashString"])(collection.name) % 997,
                    labelPlacement: theme === "night" ? "top-right" : "top-left",
                    action: "more",
                    defaultOpen: false,
                    files: previewFiles.map({
                        "FolderArchive.useEffect.makeCard.folder": (file)=>({
                                ...fileLabel(file),
                                path: file.path,
                                art: artForName(file.relativePath || file.path || "", pool)
                            })
                    }["FolderArchive.useEffect.makeCard.folder"]),
                    menu: [
                        {
                            label: "Preview images",
                            onSelect: {
                                "FolderArchive.useEffect.makeCard.folder": ()=>openPreview(collection)
                            }["FolderArchive.useEffect.makeCard.folder"]
                        },
                        {
                            label: "Download ZIP",
                            onSelect: {
                                "FolderArchive.useEffect.makeCard.folder": ()=>downloadCollection(collection)
                            }["FolderArchive.useEffect.makeCard.folder"]
                        },
                        {
                            label: "Open folder on GitHub",
                            onSelect: {
                                "FolderArchive.useEffect.makeCard.folder": ()=>window.open(`https://github.com/${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["REPOSITORY"]}/tree/${encodeURIComponent(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BRANCH"])}/${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encodePath"])(collection.name)}`, "_blank", "noopener,noreferrer")
                            }["FolderArchive.useEffect.makeCard.folder"]
                        }
                    ],
                    onFileSelect: {
                        "FolderArchive.useEffect.makeCard.folder": (file)=>{
                            const at = previewFiles.findIndex({
                                "FolderArchive.useEffect.makeCard.folder.at": (item)=>item.path === file.path
                            }["FolderArchive.useEffect.makeCard.folder.at"]);
                            openPreview(collection);
                            if (at >= 0) requestAnimationFrame({
                                "FolderArchive.useEffect.makeCard.folder": ()=>openPreviewFile(collection, at)
                            }["FolderArchive.useEffect.makeCard.folder"]);
                        }
                    }["FolderArchive.useEffect.makeCard.folder"]
                });
                const stage = makeElement("div", "card-folder");
                stage.append(folder.root);
                const bottom = makeElement("div", "card-bottom");
                const meta = makeElement("div", "card-meta");
                meta.append(makeElement("span", "card-date", plural(imageCount, "image")), makeElement("span", "card-file-count", [
                    plural(collection.files.length, "file"),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(collection.bytes)
                ].filter(Boolean).join(" · ")));
                const actions = makeElement("div", "card-actions");
                const preview = makeElement("button", "button button-secondary");
                preview.type = "button";
                preview.innerHTML = `${icons.eye}<span>Preview</span>`;
                preview.append(makeElement("span", "visually-hidden", ` ${collection.name}`));
                preview.addEventListener("click", {
                    "FolderArchive.useEffect.makeCard": ()=>openPreview(collection)
                }["FolderArchive.useEffect.makeCard"]);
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
                collection._cardDownloadUi = {
                    button: download,
                    status,
                    progressWrap,
                    progressFill
                };
                download.addEventListener("click", {
                    "FolderArchive.useEffect.makeCard": ()=>downloadCollection(collection)
                }["FolderArchive.useEffect.makeCard"]);
                actions.append(preview, download);
                bottom.append(meta, actions, progressWrap, status);
                if (!collection.previews.length) {
                    const empty = makeElement("p", "card-note", "No image previews in this folder. Download it to see every file.");
                    bottom.insertBefore(empty, meta);
                }
                card.append(heading, stage, bottom);
                return {
                    card,
                    folder
                };
            }
            function applyFiltersAndSort({ reorder = false } = {}) {
                const query = elements.search.value.trim().toLocaleLowerCase();
                elements.clearSearch.hidden = query.length === 0;
                elements.searchShortcut.hidden = query.length > 0 || document.activeElement === elements.search;
                if (reorder && cards.length > 1) {
                    const mode = SORT_MODES[sortModeIndex];
                    cards.sort({
                        "FolderArchive.useEffect.applyFiltersAndSort": (a, b)=>compareCollections(a.collection, b.collection, mode.id)
                    }["FolderArchive.useEffect.applyFiltersAndSort"]);
                    cards.forEach({
                        "FolderArchive.useEffect.applyFiltersAndSort": ({ card }, idx)=>{
                            card.style.setProperty("--card-index", String(Math.min(idx, 11)));
                            elements.list.append(card);
                        }
                    }["FolderArchive.useEffect.applyFiltersAndSort"]);
                }
                let visible = 0;
                for (const { card, collection } of cards){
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
            function updateArchiveSummary(collections) {
                if (!collections.length) {
                    elements.archiveTotals.textContent = "0 folders";
                    return;
                }
                const totalImages = collections.reduce({
                    "FolderArchive.useEffect.updateArchiveSummary.totalImages": (sum, item)=>sum + item.images.length
                }["FolderArchive.useEffect.updateArchiveSummary.totalImages"], 0);
                const totalBytes = collections.reduce({
                    "FolderArchive.useEffect.updateArchiveSummary.totalBytes": (sum, item)=>sum + item.bytes
                }["FolderArchive.useEffect.updateArchiveSummary.totalBytes"], 0);
                elements.archiveTotals.textContent = [
                    plural(collections.length, "folder"),
                    plural(totalImages, "image"),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFileSize"])(totalBytes)
                ].filter(Boolean).join(" · ");
                const counts = {
                    all: collections.length,
                    day: collections.filter({
                        "FolderArchive.useEffect.updateArchiveSummary": (item)=>item.theme === "day"
                    }["FolderArchive.useEffect.updateArchiveSummary"]).length,
                    night: collections.filter({
                        "FolderArchive.useEffect.updateArchiveSummary": (item)=>item.theme === "night"
                    }["FolderArchive.useEffect.updateArchiveSummary"]).length
                };
                scope.querySelectorAll("[data-count-for]").forEach({
                    "FolderArchive.useEffect.updateArchiveSummary": (node)=>{
                        const key = node.dataset.countFor;
                        if (key && counts[key] !== undefined) node.textContent = String(counts[key]);
                    }
                }["FolderArchive.useEffect.updateArchiveSummary"]);
                requestAnimationFrame(updateFilterPill);
            }
            function renderCollections(collections) {
                cards.forEach({
                    "FolderArchive.useEffect.renderCollections": ({ folder })=>folder.destroy()
                }["FolderArchive.useEffect.renderCollections"]);
                elements.folderTotal.textContent = String(collections.length).padStart(2, "0");
                elements.folderTotal.setAttribute("aria-label", plural(collections.length, "folder"));
                updateArchiveSummary(collections);
                elements.list.replaceChildren();
                cards = collections.map({
                    "FolderArchive.useEffect.renderCollections": (collection, index)=>{
                        const { card, folder } = makeCard(collection, index);
                        return {
                            collection,
                            card,
                            folder
                        };
                    }
                }["FolderArchive.useEffect.renderCollections"]);
                const mode = SORT_MODES[sortModeIndex];
                cards.sort({
                    "FolderArchive.useEffect.renderCollections": (a, b)=>compareCollections(a.collection, b.collection, mode.id)
                }["FolderArchive.useEffect.renderCollections"]);
                cards.forEach({
                    "FolderArchive.useEffect.renderCollections": ({ card })=>elements.list.append(card)
                }["FolderArchive.useEffect.renderCollections"]);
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
                    const res = await fetch("/api/tree", {
                        cache: "no-store"
                    });
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const data = await res.json();
                    if (!Array.isArray(data.tree)) throw new Error("Invalid tree");
                    renderCollections((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collectionsFromTree"])(data.tree));
                } catch  {
                    elements.syncStatus.replaceChildren(document.createTextNode("Couldn’t refresh folders."));
                    const retry = makeElement("button", "", "Try again");
                    retry.type = "button";
                    retry.addEventListener("click", refreshFromApi, {
                        once: true
                    });
                    elements.syncStatus.append(retry);
                    elements.syncStatus.hidden = false;
                }
            }
            const onSearchInput = {
                "FolderArchive.useEffect.onSearchInput": ()=>applyFiltersAndSort()
            }["FolderArchive.useEffect.onSearchInput"];
            const onSearchFocus = {
                "FolderArchive.useEffect.onSearchFocus": ()=>{
                    elements.searchShortcut.hidden = true;
                }
            }["FolderArchive.useEffect.onSearchFocus"];
            const onSearchBlur = {
                "FolderArchive.useEffect.onSearchBlur": ()=>{
                    elements.searchShortcut.hidden = elements.search.value.trim().length > 0;
                }
            }["FolderArchive.useEffect.onSearchBlur"];
            const onSearchKey = {
                "FolderArchive.useEffect.onSearchKey": (event)=>{
                    if (event.key === "Escape" && elements.search.value) {
                        event.preventDefault();
                        elements.search.value = "";
                        applyFiltersAndSort();
                    }
                }
            }["FolderArchive.useEffect.onSearchKey"];
            const onClearClick = {
                "FolderArchive.useEffect.onClearClick": ()=>{
                    elements.search.value = "";
                    applyFiltersAndSort();
                    elements.search.focus();
                }
            }["FolderArchive.useEffect.onClearClick"];
            const onTabsClick = {
                "FolderArchive.useEffect.onTabsClick": (event)=>{
                    const button = event.target?.closest(".filter-tab");
                    if (!button) return;
                    const nextFilter = button.dataset.filter || "all";
                    if (nextFilter === activeFilter) return;
                    activeFilter = nextFilter;
                    elements.themeTabs.querySelectorAll(".filter-tab").forEach({
                        "FolderArchive.useEffect.onTabsClick": (tab)=>{
                            const isCurrent = tab === button;
                            tab.classList.toggle("is-active", isCurrent);
                            tab.setAttribute("aria-pressed", String(isCurrent));
                        }
                    }["FolderArchive.useEffect.onTabsClick"]);
                    updateFilterPill();
                    applyFiltersAndSort();
                }
            }["FolderArchive.useEffect.onTabsClick"];
            const onSortClick = {
                "FolderArchive.useEffect.onSortClick": ()=>{
                    sortModeIndex = (sortModeIndex + 1) % SORT_MODES.length;
                    const mode = SORT_MODES[sortModeIndex];
                    elements.sortLabel.textContent = mode.label;
                    elements.sortArrow.textContent = mode.arrow;
                    elements.sortToggle.setAttribute("aria-label", `Sort order: ${mode.description}. Activate to change sort order.`);
                    applyFiltersAndSort({
                        reorder: true
                    });
                }
            }["FolderArchive.useEffect.onSortClick"];
            const onResetClick = {
                "FolderArchive.useEffect.onResetClick": ()=>{
                    elements.search.value = "";
                    activeFilter = "all";
                    elements.themeTabs.querySelectorAll(".filter-tab").forEach({
                        "FolderArchive.useEffect.onResetClick": (tab)=>{
                            const isAll = tab.dataset.filter === "all";
                            tab.classList.toggle("is-active", isAll);
                            tab.setAttribute("aria-pressed", String(isAll));
                        }
                    }["FolderArchive.useEffect.onResetClick"]);
                    updateFilterPill();
                    applyFiltersAndSort();
                }
            }["FolderArchive.useEffect.onResetClick"];
            const onDialogDownloadClick = {
                "FolderArchive.useEffect.onDialogDownloadClick": ()=>{
                    if (activeDialogCollection) downloadCollection(activeDialogCollection);
                }
            }["FolderArchive.useEffect.onDialogDownloadClick"];
            const onDocKeyDown = {
                "FolderArchive.useEffect.onDocKeyDown": (event)=>{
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
                }
            }["FolderArchive.useEffect.onDocKeyDown"];
            const closePreview = {
                "FolderArchive.useEffect.closePreview": ()=>{
                    lightboxState = null;
                    activeDialogCollection = null;
                    document.body.classList.remove("dialog-open");
                    if (typeof elements.dialog.close === "function") elements.dialog.close();
                    else {
                        elements.dialog.removeAttribute("open");
                        elements.previewContent.replaceChildren();
                    }
                }
            }["FolderArchive.useEffect.closePreview"];
            const onDialogClick = {
                "FolderArchive.useEffect.onDialogClick": (event)=>{
                    if (event.target === elements.dialog) closePreview();
                }
            }["FolderArchive.useEffect.onDialogClick"];
            const onDialogCancel = {
                "FolderArchive.useEffect.onDialogCancel": (event)=>{
                    if (lightboxState) {
                        event.preventDefault();
                        closeLightbox();
                        return;
                    }
                    document.body.classList.remove("dialog-open");
                }
            }["FolderArchive.useEffect.onDialogCancel"];
            const onDialogClose = {
                "FolderArchive.useEffect.onDialogClose": ()=>{
                    if (elements.dialog.open) return;
                    lightboxState = null;
                    activeDialogCollection = null;
                    document.body.classList.remove("dialog-open");
                    elements.previewContent.replaceChildren();
                }
            }["FolderArchive.useEffect.onDialogClose"];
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
            requestAnimationFrame({
                "FolderArchive.useEffect": ()=>{
                    document.documentElement.classList.add("motion-ready");
                    updateFilterPill();
                }
            }["FolderArchive.useEffect"]);
            document.fonts?.ready?.then(updateFilterPill);
            renderCollections((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderCatalog$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collectionsFromTree"])(initialTree));
            return ({
                "FolderArchive.useEffect": ()=>{
                    window.clearTimeout(motionTimer);
                    cards.forEach({
                        "FolderArchive.useEffect": ({ folder })=>folder.destroy()
                    }["FolderArchive.useEffect"]);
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
                }
            })["FolderArchive.useEffect"];
        }
    }["FolderArchive.useEffect"], [
        initialTree
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: rootRef,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                className: "skip-link",
                href: "#collection-list",
                children: "Skip to collections"
            }, void 0, false, {
                fileName: "[project]/src/components/FolderArchive.tsx",
                lineNumber: 896,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "archive",
                id: "collections",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "archive-shell",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                            className: "archive-header",
                            "data-enter": "",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "archive-eyebrow",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "brand-mark",
                                            "aria-hidden": "true",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                viewBox: "0 0 24 24",
                                                fill: "none",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                    d: "M3.5 6.5h6l2 2h9v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 906,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/FolderArchive.tsx",
                                                lineNumber: 905,
                                                columnNumber: 17
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 904,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "brand-name",
                                            children: "Book Storage"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 909,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "eyebrow-sep",
                                            "aria-hidden": "true",
                                            children: "·"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 910,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            id: "archive-totals",
                                            className: "archive-totals",
                                            children: "Loading archive…"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 913,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 903,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "folder-toolbar",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "folder-heading-block",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "folder-heading",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                        children: "Your library"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                                        lineNumber: 921,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        id: "folder-total",
                                                        className: "folder-total",
                                                        "aria-label": "Loading folder count",
                                                        children: "…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                                        lineNumber: 922,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/FolderArchive.tsx",
                                                lineNumber: 920,
                                                columnNumber: 17
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 919,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "search-box",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                    className: "search-icon",
                                                    "aria-hidden": "true",
                                                    viewBox: "0 0 24 24",
                                                    fill: "none",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                                            cx: "10.8",
                                                            cy: "10.8",
                                                            r: "6.8"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 930,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                            d: "m16 16 4.5 4.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 931,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 929,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "visually-hidden",
                                                    htmlFor: "collection-search",
                                                    children: "Search folders"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 933,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    id: "collection-search",
                                                    type: "search",
                                                    placeholder: "Search folders or dates…",
                                                    autoComplete: "off"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 936,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    id: "clear-search",
                                                    className: "search-clear",
                                                    type: "button",
                                                    "aria-label": "Clear search",
                                                    hidden: true,
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                        "aria-hidden": "true",
                                                        viewBox: "0 0 24 24",
                                                        fill: "none",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                            d: "M7 7l10 10M17 7 7 17"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 939,
                                                            columnNumber: 21
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                                        lineNumber: 938,
                                                        columnNumber: 19
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 937,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "search-shortcut",
                                                    className: "search-shortcut",
                                                    "aria-hidden": "true",
                                                    children: "/"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 942,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 928,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 918,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 902,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "listing-meta",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "listing-meta-left",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            id: "theme-tabs",
                                            className: "filter-tabs",
                                            role: "group",
                                            "aria-label": "Filter folders by batch",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "filter-pill",
                                                    className: "filter-pill",
                                                    "aria-hidden": "true"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 952,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    className: "filter-tab is-active",
                                                    type: "button",
                                                    "data-filter": "all",
                                                    "aria-pressed": "true",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "All"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 954,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "filter-tab-count",
                                                            "data-count-for": "all"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 955,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 953,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    className: "filter-tab",
                                                    type: "button",
                                                    "data-filter": "day",
                                                    "aria-pressed": "false",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                            "aria-hidden": "true",
                                                            viewBox: "0 0 24 24",
                                                            fill: "none",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                                                    cx: "12",
                                                                    cy: "12",
                                                                    r: "4.2"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                                    lineNumber: 959,
                                                                    columnNumber: 21
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                    d: "M12 2.5v2.3M12 19.2v2.3M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                                    lineNumber: 960,
                                                                    columnNumber: 21
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 958,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Day"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 962,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "filter-tab-count",
                                                            "data-count-for": "day"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 963,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 957,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    className: "filter-tab",
                                                    type: "button",
                                                    "data-filter": "night",
                                                    "aria-pressed": "false",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                            "aria-hidden": "true",
                                                            viewBox: "0 0 24 24",
                                                            fill: "none",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                                d: "M20.2 14.7A7.8 7.8 0 0 1 9.3 3.8a8.2 8.2 0 1 0 10.9 10.9Z"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/FolderArchive.tsx",
                                                                lineNumber: 967,
                                                                columnNumber: 21
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 966,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Night"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 969,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "filter-tab-count",
                                                            "data-count-for": "night"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 970,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 965,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 951,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "listing-count",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "collection-count",
                                                    children: "ALL FOLDERS"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 975,
                                                    columnNumber: 17
                                                }, this),
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "visible-count",
                                                    className: "visible-count"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 976,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 974,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 950,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "listing-meta-right",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "listing-hint",
                                            "aria-hidden": "true",
                                            children: "HOVER TO LEAN · OPEN TO FAN"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 981,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            id: "sort-toggle",
                                            className: "order-button",
                                            type: "button",
                                            "aria-label": "Sort order: Newest first. Activate to change sort order.",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "sort-label",
                                                    children: "NEWEST FIRST"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 990,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    id: "sort-arrow",
                                                    className: "order-arrow",
                                                    "aria-hidden": "true",
                                                    children: "↓"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 991,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 984,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 980,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 949,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "sync-status",
                            className: "sync-status",
                            role: "status",
                            hidden: true
                        }, void 0, false, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 998,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "collection-list",
                            className: "collection-grid",
                            "aria-live": "polite",
                            "aria-busy": "true",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "initial-loader",
                                role: "status",
                                "aria-live": "polite",
                                "aria-label": "Loading folders",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "initial-loader-spinner",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1002,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "initial-loader-label",
                                        children: "Loading your library"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1003,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "initial-loader-track",
                                        "aria-hidden": "true",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1005,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1004,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/FolderArchive.tsx",
                                lineNumber: 1001,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1000,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "empty-state",
                            className: "empty-state",
                            hidden: true,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                    "aria-hidden": "true",
                                    viewBox: "0 0 24 24",
                                    fill: "none",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                        d: "M3.5 6.5h6l2 2h9v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1012,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1011,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    children: "No matching folders"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1014,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: "Try a different search term or reset the active batch filter."
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1015,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    id: "reset-filters",
                                    className: "button button-secondary empty-reset",
                                    type: "button",
                                    children: "Show all folders"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1016,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1010,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("noscript", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "noscript",
                                children: [
                                    "Enable JavaScript to browse and download folders, or",
                                    " ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                        href: "https://github.com/owaiskhan-ash/Storage-Books/tree/main",
                                        children: "view them on GitHub"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1024,
                                        columnNumber: 15
                                    }, this),
                                    "."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/FolderArchive.tsx",
                                lineNumber: 1022,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1021,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/FolderArchive.tsx",
                    lineNumber: 901,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/FolderArchive.tsx",
                lineNumber: 900,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
                id: "preview-dialog",
                className: "preview-dialog",
                "aria-labelledby": "preview-title",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "dialog-frame",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "dialog-heading",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dialog-title-group",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            id: "preview-kicker",
                                            className: "dialog-kicker",
                                            children: "FOLDER PREVIEW"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1034,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            id: "preview-title",
                                            children: "Folder contents"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1037,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            id: "preview-summary"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1038,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1033,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dialog-controls",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            id: "dialog-search-wrap",
                                            className: "dialog-search",
                                            hidden: true,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                    "aria-hidden": "true",
                                                    viewBox: "0 0 24 24",
                                                    fill: "none",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                                            cx: "10.8",
                                                            cy: "10.8",
                                                            r: "6.8"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 1044,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                            d: "m16 16 4.5 4.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                                            lineNumber: 1045,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1043,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "visually-hidden",
                                                    htmlFor: "dialog-file-search",
                                                    children: "Filter files in this folder"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1047,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    id: "dialog-file-search",
                                                    type: "search",
                                                    placeholder: "Filter titles…",
                                                    autoComplete: "off"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1050,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1042,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            id: "dialog-download",
                                            className: "button button-primary dialog-download-btn",
                                            type: "button",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                    "aria-hidden": "true",
                                                    viewBox: "0 0 24 24",
                                                    fill: "none",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                        d: "M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                                        lineNumber: 1054,
                                                        columnNumber: 19
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1053,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "button-label",
                                                    children: "Download ZIP"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1056,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1052,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            id: "close-preview",
                                            className: "icon-button dialog-close",
                                            type: "button",
                                            "aria-label": "Close preview",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                "aria-hidden": "true",
                                                viewBox: "0 0 24 24",
                                                fill: "none",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                    d: "M6 6l12 12M18 6 6 18"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                                    lineNumber: 1060,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/FolderArchive.tsx",
                                                lineNumber: 1059,
                                                columnNumber: 17
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/FolderArchive.tsx",
                                            lineNumber: 1058,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1041,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1032,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "dialog-download-bar",
                            className: "dialog-download-bar",
                            hidden: true,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "download-progress",
                                    "aria-hidden": "true",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        id: "dialog-progress-fill",
                                        className: "download-progress-fill"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/FolderArchive.tsx",
                                        lineNumber: 1068,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1067,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    id: "dialog-download-status",
                                    className: "dialog-download-status",
                                    role: "status"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/FolderArchive.tsx",
                                    lineNumber: 1070,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1066,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            id: "preview-content",
                            className: "dialog-content"
                        }, void 0, false, {
                            fileName: "[project]/src/components/FolderArchive.tsx",
                            lineNumber: 1073,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/FolderArchive.tsx",
                    lineNumber: 1031,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/FolderArchive.tsx",
                lineNumber: 1030,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/FolderArchive.tsx",
        lineNumber: 895,
        columnNumber: 5
    }, this);
}
_s(FolderArchive, "Bbi/gSzGuaeygbnzN31K04tsrQ0=");
_c = FolderArchive;
var _c;
__turbopack_context__.k.register(_c, "FolderArchive");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/folderArt.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ART_PRESETS",
    ()=>ART_PRESETS,
    "createArtJob",
    ()=>createArtJob,
    "fanSlot",
    ()=>fanSlot,
    "hashString",
    ()=>hashString,
    "hexToRgb",
    ()=>hexToRgb,
    "paintArt",
    ()=>paintArt,
    "rng",
    ()=>rng
]);
const ART_PRESETS = {
    aurora: {
        style: "streak",
        colors: [
            "#f4efe9",
            "#e9c2b8",
            "#c2433f",
            "#2a1e2a",
            "#22395e",
            "#6f97c2",
            "#e5edf4"
        ],
        scale: 0.7,
        warp: 1.4,
        angle: -0.62,
        gloss: 0.18,
        veins: 0
    },
    ember: {
        style: "marble",
        colors: [
            "#07090c",
            "#16252c",
            "#3d5f68",
            "#1a1416",
            "#a3201a",
            "#ef4a2b",
            "#ff8a5c"
        ],
        scale: 0.62,
        warp: 3.2,
        angle: -0.5,
        gloss: 0.55,
        veins: 0.6
    },
    dusk: {
        style: "marble",
        colors: [
            "#120c18",
            "#3e2850",
            "#8f6c9c",
            "#2b1a24",
            "#b3502f",
            "#eab08a",
            "#fbe7d2"
        ],
        scale: 0.75,
        warp: 3.6,
        angle: 0.8,
        gloss: 0.5,
        veins: 0.5
    },
    glacier: {
        style: "streak",
        colors: [
            "#f7f8fa",
            "#d9e2ea",
            "#9fb4c7",
            "#e8edf2",
            "#bccbd8",
            "#ffffff"
        ],
        scale: 0.7,
        warp: 1.6,
        angle: 0.35,
        gloss: 0.25,
        veins: 0
    },
    verdant: {
        style: "marble",
        colors: [
            "#070b08",
            "#173024",
            "#4f7a5a",
            "#141812",
            "#a7843a",
            "#e9cf87",
            "#fbf3d6"
        ],
        scale: 0.7,
        warp: 3.4,
        angle: 2.1,
        gloss: 0.5,
        veins: 0.5
    }
};
function hexToRgb(hex) {
    let h = String(hex).trim().replace(/^#/, "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080;
    return [
        n >> 16 & 255,
        n >> 8 & 255,
        n & 255
    ];
}
function rng(seed) {
    let a = seed >>> 0;
    return ()=>{
        a = a + 0x6d2b79f5 >>> 0;
        let t = a;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}
function hashString(s) {
    let h = 2166136261;
    for(let i = 0; i < s.length; i++)h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
}
function makeFbm(seed) {
    const random = rng(seed);
    const perm = new Uint8Array(512);
    const grad = new Float32Array(512);
    const p = [];
    for(let i = 0; i < 256; i++)p.push(i);
    for(let i = 255; i > 0; i--){
        const j = Math.floor(random() * (i + 1));
        const t = p[i];
        p[i] = p[j];
        p[j] = t;
    }
    for(let i = 0; i < 512; i++)perm[i] = p[i & 255];
    for(let i = 0; i < 256; i++){
        const angle = random() * Math.PI * 2;
        grad[i * 2] = Math.cos(angle);
        grad[i * 2 + 1] = Math.sin(angle);
    }
    const noise = (x, y)=>{
        const xi = Math.floor(x);
        const yi = Math.floor(y);
        const xf = x - xi;
        const yf = y - yi;
        const X = xi & 255;
        const Y = yi & 255;
        const h00 = perm[X + perm[Y]] * 2;
        const h10 = perm[X + 1 + perm[Y]] * 2;
        const h01 = perm[X + perm[Y + 1]] * 2;
        const h11 = perm[X + 1 + perm[Y + 1]] * 2;
        const d00 = grad[h00] * xf + grad[h00 + 1] * yf;
        const d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
        const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1);
        const d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
        const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
        const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
        return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    };
    return (x, y, octaves)=>{
        let sum = 0;
        let amp = 0.5;
        for(let i = 0; i < octaves; i++){
            sum += amp * noise(x, y);
            const nx = 1.6 * x + 1.2 * y + 7.1;
            y = -1.2 * x + 1.6 * y + 3.3;
            x = nx;
            amp *= 0.5;
        }
        return sum;
    };
}
const recipeOf = (art)=>typeof art === "string" ? ART_PRESETS[art] || ART_PRESETS.aurora : art;
function createArtJob(width, height, recipe, seed) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const colors = recipe.colors && recipe.colors.length >= 2 ? recipe.colors : [
        "#111111",
        "#eeeeee"
    ];
    const stops = colors.map((color, i)=>({
            t: i / (colors.length - 1),
            c: hexToRgb(color)
        }));
    const scale = recipe.scale ?? 0.7;
    const warp = recipe.warp ?? 3;
    const gloss = recipe.gloss ?? 0.4;
    const veins = recipe.veins ?? 0;
    const streak = recipe.style === "streak";
    const fbm = makeFbm(seed * 977 + 13);
    const random = rng(seed + 1);
    const ox = random() * 50;
    const oy = random() * 50;
    const angle = (recipe.angle ?? 0) + (random() - 0.5) * 0.5;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const m = Math.min(w, h);
    const gw = Math.ceil(w / 2) + 3;
    const gh = Math.ceil(h / 2) + 3;
    const G = new Float32Array(gw * gh);
    const GQ = new Float32Array(gw * gh);
    const F = new Float32Array(w * h);
    const Q = new Float32Array(w * h);
    const pixels = new Uint8ClampedArray(w * h * 4);
    let row = 0;
    const field = (gy)=>{
        for(let gx = 0; gx < gw; gx++){
            const u = ((gx - 1) * 2 - w / 2) / m;
            const v = ((gy - 1) * 2 - h / 2) / m;
            let px = (u * ca - v * sa) * scale;
            let py = (u * sa + v * ca) * scale;
            if (streak) {
                px *= 0.14;
                py *= 2.2;
            }
            px += ox;
            py += oy;
            const qx = fbm(px, py, 3);
            const qy = fbm(px + 5.2, py + 1.3, 3);
            const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3);
            const ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
            G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
            GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
        }
    };
    const upsample = ()=>{
        const cr = (a, b, c, d)=>(-a + 9 * b + 9 * c - d) / 16;
        const T = new Float32Array(w * gh);
        for(let gy = 0; gy < gh; gy++){
            const r = gy * gw;
            for(let x = 0; x < w; x++){
                const c = (x >> 1) + 1;
                T[gy * w + x] = x & 1 ? cr(G[r + c - 1], G[r + c], G[r + c + 1], G[r + c + 2]) : G[r + c];
            }
        }
        for(let y = 0; y < h; y++){
            const c = (y >> 1) + 1;
            for(let x = 0; x < w; x++){
                F[y * w + x] = y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
                const gx = (x >> 1) + 1;
                const q0 = GQ[c * gw + gx];
                const qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0;
                const q1 = y & 1 ? x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx] : qx;
                Q[y * w + x] = (qx + q1) / 2;
            }
        }
    };
    const colorize = ()=>{
        const sample = [];
        const stride = Math.max(1, Math.floor(F.length / 4096));
        for(let i = 0; i < F.length; i += stride)sample.push(F[i]);
        sample.sort((a, b)=>a - b);
        const lo = sample[Math.floor(sample.length * 0.02)];
        const hi = sample[Math.floor(sample.length * 0.98)];
        const k = 1 / (hi - lo || 1);
        const lx = -0.55;
        const ly = -0.65;
        const lz = 0.52;
        const slope = k * m * 0.012;
        for(let y = 0; y < h; y++){
            for(let x = 0; x < w; x++){
                const i = y * w + x;
                let t = (F[i] - lo) * k;
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                let j = 1;
                while(j < stops.length - 1 && stops[j].t < t)j++;
                const a = stops[j - 1];
                const b = stops[j];
                let f = (t - a.t) / (b.t - a.t || 1);
                f = f < 0 ? 0 : f > 1 ? 1 : f;
                f = f * f * (3 - 2 * f);
                const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope;
                const gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
                const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
                const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255;
                const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24);
                const vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
                const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
                pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec;
                pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec;
                pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec;
                pixels[i * 4 + 3] = 255;
            }
        }
    };
    const step = (rows)=>{
        if (row >= gh) return true;
        const end = Math.min(gh, row + Math.max(1, rows));
        while(row < end)field(row++);
        if (row < gh) return false;
        upsample();
        colorize();
        return true;
    };
    return {
        width: w,
        height: h,
        pixels,
        step
    };
}
const artCache = new Map();
const queue = [];
let pumping = false;
const calm = ()=>typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function pump() {
    if (pumping) return;
    pumping = true;
    const tick = ()=>{
        const until = performance.now() + 7;
        while(queue.length && performance.now() < until){
            const head = queue[0];
            if (head.job.step(calm() ? 10 : 4)) {
                queue.shift();
                const canvas = document.createElement("canvas");
                canvas.width = head.job.width;
                canvas.height = head.job.height;
                canvas.getContext("2d")?.putImageData(new ImageData(head.job.pixels, canvas.width, canvas.height), 0, 0);
                head.done(canvas);
            }
        }
        if (queue.length) requestAnimationFrame(tick);
        else pumping = false;
    };
    requestAnimationFrame(tick);
}
function paintArt(art, seed, w, h, priority = 0) {
    const recipe = recipeOf(art);
    const key = JSON.stringify([
        recipe,
        seed,
        w,
        h
    ]);
    const cached = artCache.get(key);
    if (cached) return cached;
    const promise = new Promise((done)=>{
        let at = queue.length;
        while(at > 1 && queue[at - 1].priority > priority)at--;
        queue.splice(at, 0, {
            job: createArtJob(w, h, recipe, seed),
            priority,
            done
        });
        pump();
    });
    artCache.set(key, promise);
    return promise;
}
function fanSlot(index, count) {
    return count <= 1 ? 0 : index / (count - 1) * 2 - 1;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/folderCatalog.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BRANCH",
    ()=>BRANCH,
    "LEGACY_YEAR",
    ()=>LEGACY_YEAR,
    "REPOSITORY",
    ()=>REPOSITORY,
    "collectionsFromTree",
    ()=>collectionsFromTree,
    "encodePath",
    ()=>encodePath,
    "folderTheme",
    ()=>folderTheme,
    "formatFileSize",
    ()=>formatFileSize,
    "formatFolderDate",
    ()=>formatFolderDate,
    "isImage",
    ()=>isImage,
    "isPreviewableImage",
    ()=>isPreviewableImage,
    "isReservedDirectory",
    ()=>isReservedDirectory,
    "parseFolderDate",
    ()=>parseFolderDate
]);
const REPOSITORY = "owaiskhan-ash/Storage-Books";
const BRANCH = "main";
const LEGACY_YEAR = 2026;
const RESERVED_DIRECTORIES = new Set([
    "site",
    "scripts",
    "tests",
    "test",
    "frontend",
    "node_modules",
    "dist",
    "build",
    "out",
    "src",
    "public",
    "web",
    "film",
    "original-repo",
    "storage-books-github"
]);
const MONTHS = {
    jan: 1,
    january: 1,
    feb: 2,
    february: 2,
    mar: 3,
    march: 3,
    apr: 4,
    april: 4,
    may: 5,
    jun: 6,
    june: 6,
    jul: 7,
    july: 7,
    aug: 8,
    august: 8,
    sep: 9,
    sept: 9,
    september: 9,
    oct: 10,
    october: 10,
    nov: 11,
    november: 11,
    dec: 12,
    december: 12
};
const MONTH_PATTERN = "(?:january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)";
const NIGHT_NAME = /\bnight\b/i;
const DAY_NAME = /\bday\b/i;
const dayFirst = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s._-]+(${MONTH_PATTERN})\\b`, "i");
const monthFirst = new RegExp(`\\b(${MONTH_PATTERN})[\\s._-]+(\\d{1,2})(?:st|nd|rd|th)?\\b`, "i");
const collator = new Intl.Collator("en", {
    numeric: true,
    sensitivity: "base"
});
const IMAGE_EXTENSION = /\.(?:avif|bmp|gif|heic|heif|jpe?g|png|svg|tiff?|webp)$/i;
const PREVIEW_EXTENSION = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
function isReservedDirectory(name) {
    return name.startsWith(".") || RESERVED_DIRECTORIES.has(name.toLowerCase());
}
function validDate(year, month, day, inferredYear) {
    const timestamp = Date.UTC(year, month - 1, day);
    const date = new Date(timestamp);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        return null;
    }
    return {
        year,
        month,
        day,
        inferredYear,
        timestamp
    };
}
function parseFolderDate(name) {
    const iso = name.match(/(?:^|[^\d])((?:19|20)\d{2})[-_./](\d{1,2})[-_./](\d{1,2})(?!\d)/);
    if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]), false);
    const numeric = name.match(/(?:^|[^\d])(\d{1,2})[-_./](\d{1,2})[-_./]((?:19|20)\d{2})(?!\d)/);
    if (numeric) return validDate(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]), false);
    const firstDay = name.match(dayFirst);
    const firstMonth = name.match(monthFirst);
    if (!firstDay && !firstMonth) return null;
    const yearMatch = name.match(/\b(?:19|20)\d{2}\b/);
    const year = yearMatch ? Number(yearMatch[0]) : LEGACY_YEAR;
    const month = MONTHS[(firstDay ? firstDay[2] : firstMonth[1]).toLowerCase()];
    const day = Number(firstDay ? firstDay[1] : firstMonth[2]);
    return validDate(year, month, day, !yearMatch);
}
function isImage(path) {
    return IMAGE_EXTENSION.test(path);
}
function isPreviewableImage(path) {
    return PREVIEW_EXTENSION.test(path);
}
function folderTheme(name) {
    if (typeof name !== "string") return "plain";
    if (NIGHT_NAME.test(name)) return "night";
    if (DAY_NAME.test(name)) return "day";
    return "plain";
}
function collectionsFromTree(tree) {
    const groups = new Map();
    for (const item of tree){
        if (item.type !== "blob" || typeof item.path !== "string") continue;
        const slash = item.path.indexOf("/");
        if (slash < 1) continue;
        const name = item.path.slice(0, slash);
        const relativePath = item.path.slice(slash + 1);
        if (isReservedDirectory(name) || !relativePath || relativePath.split("/").some((part)=>part === "." || part === "..")) {
            continue;
        }
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push({
            path: item.path,
            relativePath,
            size: Number.isFinite(item.size) && (item.size ?? 0) >= 0 ? item.size : 0,
            isImage: isImage(relativePath),
            isPreviewable: isPreviewableImage(relativePath)
        });
    }
    return [
        ...groups.entries()
    ].map(([name, files])=>{
        files.sort((a, b)=>collator.compare(a.relativePath, b.relativePath));
        const images = files.filter((file)=>file.isImage);
        return {
            name,
            theme: folderTheme(name),
            date: parseFolderDate(name),
            files,
            images,
            previews: files.filter((file)=>file.isPreviewable),
            bytes: files.reduce((sum, file)=>sum + file.size, 0)
        };
    }).sort((a, b)=>{
        if (a.date && b.date && a.date.timestamp !== b.date.timestamp) return b.date.timestamp - a.date.timestamp;
        if (a.date && !b.date) return -1;
        if (!a.date && b.date) return 1;
        return collator.compare(a.name, b.name);
    });
}
function formatFolderDate(date) {
    if (!date) return "UNDATED FOLDER";
    const month = new Intl.DateTimeFormat("en", {
        month: "long",
        timeZone: "UTC"
    }).format(new Date(date.timestamp));
    return `${month.toUpperCase()} ${String(date.day).padStart(2, "0")}${date.inferredYear ? "" : `, ${date.year}`}`;
}
function formatFileSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}
function encodePath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/folderZip.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createFolderZip",
    ()=>createFolderZip
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jszip/lib/index.js [app-client] (ecmascript)");
;
async function createFolderZip(collection, { fetchFile, onProgress = ()=>{}, concurrency = 4 }) {
    if (!collection.files.length) throw new Error("This folder has no files to download.");
    const zip = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]();
    const folder = zip.folder(collection.name);
    const controller = new AbortController();
    let next = 0;
    let completed = 0;
    const workerCount = Math.max(1, Math.min(Math.floor(concurrency) || 1, collection.files.length));
    async function worker() {
        while(!controller.signal.aborted && next < collection.files.length){
            const file = collection.files[next++];
            const response = await fetchFile(file.path, {
                signal: controller.signal
            });
            if (!response.ok) throw new Error(`Could not fetch ${file.relativePath} (HTTP ${response.status}).`);
            const bytes = await response.arrayBuffer();
            if (controller.signal.aborted) return;
            folder.file(file.relativePath, bytes, {
                binary: true
            });
            completed += 1;
            onProgress({
                phase: "fetch",
                completed,
                total: collection.files.length
            });
        }
    }
    try {
        await Promise.all(Array.from({
            length: workerCount
        }, worker));
    } catch (error) {
        controller.abort();
        throw error;
    }
    onProgress({
        phase: "zip",
        percent: 0
    });
    return zip.generateAsync({
        type: "blob",
        compression: "STORE",
        streamFiles: true
    }, (metadata)=>{
        onProgress({
            phase: "zip",
            percent: Math.round(metadata.percent)
        });
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/glassFolder.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createGlassFolder",
    ()=>createGlassFolder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/folderArt.ts [app-client] (ecmascript)");
;
const W = 340;
const H = 272;
const HEADROOM = 54;
const FRONT_TOP = 74;
const FRONT_H = H - FRONT_TOP;
const SHEET_W = 272;
const SHEET_H = 184;
const MAX_VISIBLE = 4;
const BACK_PATH = "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z";
const FRONT_PATH = "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 " + (FRONT_H - 22) + "A22 22 0 0 1 318 " + FRONT_H + "L22 " + FRONT_H + "A22 22 0 0 1 0 " + (FRONT_H - 22) + "Z";
let uidSeq = 0;
const instances = new Set();
let listening = false;
function onDocumentKey(event) {
    if (event.key !== "Escape") return;
    for (const instance of instances){
        if (instance.menuOpen) {
            event.stopPropagation();
            instance.setMenuOpen(false);
            instance.keyButton?.focus();
            return;
        }
    }
    for (const instance of instances){
        if (instance.isOpen()) {
            instance.setOpen(false);
            instance.hitButton?.focus();
            return;
        }
    }
}
function onDocumentPointerDown(event) {
    const target = event.target;
    for (const instance of instances){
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
    document.addEventListener("keydown", onDocumentKey);
    document.addEventListener("pointerdown", onDocumentPointerDown);
}
const svg = (markup)=>{
    const wrapper = document.createElement("div");
    wrapper.innerHTML = markup;
    return wrapper.firstElementChild;
};
const ICON_PLUS = '<svg class="gf-glyph gf-glyph--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"></path></svg>';
const ICON_MORE = '<svg class="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="11" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="21" y="1.5" width="8" height="9" rx="3.4"></rect></svg>';
function plural(number, singular, pluralForm = `${singular}s`) {
    return `${number.toLocaleString("en")} ${number === 1 ? singular : pluralForm}`;
}
function createGlassFolder(options = {}) {
    const { label = "My Files", meta = null, tone = "light", art = "aurora", seed = 3, image = null, files: initialFiles = [], action = "more", onAdd = null, onFilesChange = null, menu = [], labelPlacement = "bottom-left", open: openProp = null, defaultOpen = false, onOpenChange = null, onFileSelect = null, appear = true, appearDelay = 0 } = options;
    const uid = `gf${uidSeq += 1}`;
    const root = document.createElement("div");
    root.className = "gf-root";
    root.dataset.tone = tone;
    root.dataset.place = labelPlacement;
    root.style.setProperty("--gf-uid", uid);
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
        <div class="gf-menu" role="menu" aria-label="${label.replace(/"/g, "&quot;")} options"></div>
      </div>
    </div>
  `;
    const stage = root.querySelector(".gf-stage");
    const backEl = root.querySelector(".gf-back");
    const artSlot = root.querySelector(".gf-art-slot");
    const frontEl = root.querySelector(".gf-front");
    const hitButton = root.querySelector(".gf-hit");
    const titleEl = root.querySelector(".gf-title");
    const metaEl = root.querySelector(".gf-meta");
    const filesEl = root.querySelector(".gf-files");
    const keyButton = root.querySelector(".gf-key");
    const menuEl = root.querySelector(".gf-menu");
    const glassEl = root.querySelector(".gf-front-glass");
    backEl.style.clipPath = `path('${BACK_PATH}')`;
    glassEl.style.clipPath = `path('${FRONT_PATH}')`;
    let files = initialFiles.map((file, index)=>({
            ...file,
            id: index
        }));
    let nextId = files.length;
    let droppedId = null;
    let openState = defaultOpen;
    let menuOpen = false;
    let entered = !appear;
    let painted = false;
    let sheetArtRequested = false;
    let scale = 1;
    let lastWidth = 0;
    const isOpen = ()=>openProp === null ? openState : openProp;
    const metaLine = ()=>meta ?? plural(files.length, "item");
    const withOpenState = (next)=>{
        if (openProp === null) openState = next;
        root.toggleAttribute("data-open", next);
        hitButton.setAttribute("aria-expanded", String(next));
        hitButton.setAttribute("aria-label", `${next ? "Close" : "Open"} ${label}, ${metaLine()}`);
        filesEl.toggleAttribute("inert", !next);
        onOpenChange?.(next);
        if (next) paintSheetArt();
    };
    const setOpen = (next)=>{
        if (next === isOpen()) return;
        withOpenState(next);
    };
    const setMenuOpen = (next)=>{
        menuOpen = next;
        menuEl.toggleAttribute("data-open", next);
        keyButton.setAttribute("aria-expanded", String(next));
        menuEl.querySelectorAll("[role=menuitem]").forEach((item)=>{
            item.tabIndex = next ? -1 : 0;
            item.disabled = !next;
        });
        if (next) menuEl.querySelector("[role=menuitem]")?.focus();
    };
    const density = ()=>Math.min(1.5, Math.max(1, ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : window.devicePixelRatio || 1)) * scale;
    const paintBack = ()=>{
        if (painted) return;
        painted = true;
        if (image) {
            const img = document.createElement("img");
            img.className = "gf-art";
            img.src = image;
            img.alt = "";
            img.width = W + 24;
            img.height = H + 24;
            img.draggable = false;
            artSlot.replaceChildren(img);
            return;
        }
        if (art === "none") return;
        const d = density();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["paintArt"])(art, seed, Math.round((W + 24) * d), Math.round((H + 24) * d), 0).then((source)=>{
            if (!source) return;
            const canvas = document.createElement("canvas");
            canvas.className = "gf-art";
            canvas.setAttribute("aria-hidden", "true");
            canvas.width = source.width;
            canvas.height = source.height;
            canvas.style.width = `${W + 24}px`;
            canvas.style.height = `${H + 24}px`;
            canvas.style.maxWidth = "none";
            canvas.getContext("2d")?.drawImage(source, 0, 0);
            artSlot.replaceChildren(canvas);
            requestAnimationFrame(()=>canvas.setAttribute("data-ready", ""));
        });
    };
    function paintSheetArt() {
        if (sheetArtRequested) return;
        sheetArtRequested = true;
        filesEl.querySelectorAll("canvas.gf-sheet-art[data-art]").forEach((canvas)=>{
            const d = Math.min(density(), 1.25);
            const recipe = canvas.dataset.recipe ? JSON.parse(canvas.dataset.recipe) : canvas.dataset.art;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["paintArt"])(recipe, Number(canvas.dataset.seed), Math.round(SHEET_W * d), Math.round(SHEET_H * d), 1).then((source)=>{
                if (!source) return;
                canvas.width = source.width;
                canvas.height = source.height;
                canvas.style.width = `${SHEET_W}px`;
                canvas.style.height = `${SHEET_H}px`;
                canvas.style.maxWidth = "none";
                canvas.getContext("2d")?.drawImage(source, 0, 0);
                requestAnimationFrame(()=>canvas.setAttribute("data-ready", ""));
            });
        });
    }
    function renderFiles() {
        const start = Math.max(0, files.length - MAX_VISIBLE);
        const visible = files.slice(start);
        const open = isOpen();
        const nodes = visible.map((file, offset)=>{
            const index = start + offset;
            const slot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fanSlot"])(offset, visible.length);
            const jitter = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rng"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hashString"])(file.name) + file.id);
            const picture = Boolean(file.art || file.image);
            const sheet = document.createElement(file.href ? "a" : "button");
            sheet.className = `gf-sheet${picture ? " gf-sheet--art" : ""}${file.id === droppedId ? " gf-sheet--drop" : ""}`;
            if (sheet instanceof HTMLAnchorElement && file.href) sheet.href = file.href;
            else if (sheet instanceof HTMLButtonElement) sheet.type = "button";
            sheet.style.setProperty("--gf-slot", String(slot));
            sheet.style.setProperty("--gf-depth", String(visible.length - 1 - offset));
            sheet.style.setProperty("--gf-jx", `${((jitter() - 0.5) * 10).toFixed(2)}px`);
            sheet.style.setProperty("--gf-jr", `${((jitter() - 0.5) * 3.2).toFixed(2)}deg`);
            sheet.style.zIndex = String(offset + 1);
            sheet.dataset.fileIndex = String(index);
            if (picture) {
                if (file.image) {
                    const img = document.createElement("img");
                    img.className = "gf-sheet-art";
                    img.src = file.image;
                    img.alt = "";
                    img.width = SHEET_W;
                    img.height = SHEET_H;
                    img.draggable = false;
                    sheet.append(img);
                } else {
                    const canvas = document.createElement("canvas");
                    canvas.className = "gf-sheet-art";
                    canvas.setAttribute("aria-hidden", "true");
                    canvas.dataset.art = typeof file.art === "string" ? file.art : "recipe";
                    canvas.dataset.seed = String((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$folderArt$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hashString"])(file.name) % 997);
                    if (typeof file.art !== "string") canvas.dataset.recipe = JSON.stringify(file.art);
                    canvas.style.width = `${SHEET_W}px`;
                    canvas.style.height = `${SHEET_H}px`;
                    canvas.style.maxWidth = "none";
                    sheet.append(canvas);
                    if (open) paintSheetArt();
                }
            } else {
                const lines = document.createElement("span");
                lines.className = "gf-lines";
                lines.setAttribute("aria-hidden", "true");
                [
                    86,
                    92,
                    64,
                    88,
                    42
                ].forEach((width)=>{
                    const line = document.createElement("i");
                    line.style.width = `${width}%`;
                    lines.append(line);
                });
                sheet.append(lines);
            }
            const head = document.createElement("span");
            head.className = "gf-sheet-head";
            const name = document.createElement("span");
            name.className = "gf-sheet-name";
            name.textContent = file.name;
            head.append(name);
            if (file.meta) {
                const fileMeta = document.createElement("span");
                fileMeta.className = "gf-sheet-meta";
                fileMeta.textContent = file.meta;
                head.append(fileMeta);
            }
            sheet.append(head);
            sheet.addEventListener("animationend", ()=>{
                if (file.id === droppedId) {
                    droppedId = null;
                    sheet.classList.remove("gf-sheet--drop");
                }
            });
            sheet.addEventListener("click", ()=>onFileSelect?.(file, index));
            const slotWrap = document.createElement("div");
            slotWrap.className = "gf-sheet-slot";
            slotWrap.setAttribute("role", "listitem");
            slotWrap.append(sheet);
            return slotWrap;
        });
        filesEl.replaceChildren(...nodes);
    }
    const refreshLabel = ()=>{
        titleEl.textContent = label;
        titleEl.title = label;
        metaEl.textContent = metaLine();
        hitButton.setAttribute("aria-label", `${isOpen() ? "Close" : "Open"} ${label}, ${metaLine()}`);
    };
    const rollMeta = ()=>{
        metaEl.textContent = metaLine();
        metaEl.style.animation = "none";
        void metaEl.offsetWidth;
        metaEl.style.animation = "";
    };
    const addFile = ()=>{
        const made = onAdd?.(files);
        const file = made || {
            name: `Untitled ${files.length + 1}`,
            meta: "Just now"
        };
        const id = nextId++;
        files = [
            ...files,
            {
                ...file,
                id
            }
        ];
        droppedId = id;
        renderFiles();
        rollMeta();
        frontEl.classList.remove("gf-front--bump");
        void frontEl.offsetWidth;
        frontEl.classList.add("gf-front--bump");
        keyButton.querySelector(".gf-glyph")?.remove();
        keyButton.append(svg(action === "add" ? ICON_PLUS : ICON_MORE));
        onFilesChange?.(files.map((item)=>({
                name: item.name,
                meta: item.meta,
                path: item.path,
                art: item.art,
                image: item.image,
                href: item.href
            })));
    };
    titleEl.textContent = label;
    titleEl.title = label;
    metaEl.textContent = metaLine();
    filesEl.setAttribute("aria-label", `${label} contents`);
    hitButton.setAttribute("aria-expanded", "false");
    hitButton.setAttribute("aria-label", `Open ${label}, ${metaLine()}`);
    if (action === "none") {
        keyButton.remove();
    } else {
        keyButton.className = `gf-key gf-key--${action}`;
        keyButton.insertAdjacentHTML("beforeend", action === "add" ? ICON_PLUS : ICON_MORE);
        keyButton.setAttribute("aria-label", action === "add" ? `Add a file to ${label}` : `More options for ${label}`);
        if (action === "more") {
            keyButton.setAttribute("aria-haspopup", "menu");
            keyButton.setAttribute("aria-expanded", "false");
            keyButton.setAttribute("aria-controls", `gf-menu-${uid}`);
            menuEl.id = `gf-menu-${uid}`;
        }
        keyButton.addEventListener("click", ()=>{
            if (action === "add") addFile();
            else setMenuOpen(!menuOpen);
        });
    }
    const menuItems = [
        {
            label: isOpen() ? "Close folder" : "Open folder",
            onSelect: ()=>setOpen(!isOpen())
        },
        ...menu
    ];
    for (const [index, item] of menuItems.entries()){
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("role", "menuitem");
        button.className = `gf-menu-item${item.danger ? " gf-menu-item--danger" : ""}${index === 0 ? " gf-menu-item--lead" : ""}`;
        button.textContent = item.label;
        button.disabled = !menuOpen;
        button.addEventListener("click", ()=>{
            const wasOpen = isOpen();
            setMenuOpen(false);
            keyButton.focus();
            if (index === 0) {
                menuItems[0].label = wasOpen ? "Open folder" : "Close folder";
                button.textContent = menuItems[0].label;
            }
            item.onSelect?.();
        });
        menuEl.append(button);
    }
    menuEl.addEventListener("keydown", (event)=>{
        const items = [
            ...menuEl.querySelectorAll("[role=menuitem]")
        ];
        const at = items.indexOf(document.activeElement);
        const go = (target)=>{
            event.preventDefault();
            items[(target + items.length) % items.length]?.focus();
        };
        if (event.key === "ArrowDown") go(at + 1);
        else if (event.key === "ArrowUp") go(at - 1);
        else if (event.key === "Home") go(0);
        else if (event.key === "End") go(items.length - 1);
        else if (event.key === "Tab") setMenuOpen(false);
    });
    if (!menuItems.length || action === "none") menuEl.remove();
    hitButton.addEventListener("click", ()=>{
        setMenuOpen(false);
        setOpen(!isOpen());
    });
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const writeTilt = ()=>{
        frame = 0;
        root.style.setProperty("--gf-px", pointerX.toFixed(3));
        root.style.setProperty("--gf-py", pointerY.toFixed(3));
    };
    root.addEventListener("pointermove", (event)=>{
        if (event.pointerType === "touch") return;
        const rect = root.getBoundingClientRect();
        pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
        pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
        if (!frame) frame = requestAnimationFrame(writeTilt);
    });
    root.addEventListener("pointerleave", ()=>{
        pointerX = 0;
        pointerY = 0;
        if (!frame) frame = requestAnimationFrame(writeTilt);
    });
    const fit = ()=>{
        const width = root.clientWidth;
        if (!width || Math.abs(width - lastWidth) < 0.5) return;
        lastWidth = width;
        scale = width / W;
        stage.style.transform = `translateY(${(HEADROOM * scale).toFixed(2)}px) scale(${scale.toFixed(5)})`;
    };
    const resizeObserver = typeof ResizeObserver === "undefined" ? {
        observe () {},
        disconnect () {}
    } : new ResizeObserver(fit);
    resizeObserver.observe(root);
    fit();
    let entranceTimer = 0;
    if (!appear || typeof IntersectionObserver === "undefined") {
        entered = true;
        root.setAttribute("data-entered", "");
        paintBack();
    } else {
        const io = new IntersectionObserver((entries)=>{
            if (!entries.some((entry)=>entry.isIntersecting)) return;
            io.disconnect();
            entranceTimer = window.setTimeout(()=>{
                entered = true;
                root.setAttribute("data-entered", "");
                paintBack();
            }, appearDelay);
        }, {
            threshold: 0.25,
            rootMargin: "120px"
        });
        io.observe(root);
    }
    filesEl.toggleAttribute("inert", !isOpen());
    root.toggleAttribute("data-open", isOpen());
    if (isOpen()) {
        root.setAttribute("data-open", "");
        filesEl.removeAttribute("inert");
    }
    renderFiles();
    const instance = {
        root,
        label,
        isOpen,
        setOpen,
        setMenuOpen,
        get menuOpen () {
            return menuOpen;
        },
        get entered () {
            return entered;
        },
        hitButton,
        keyButton: action === "none" ? null : keyButton,
        menuEl: action === "none" ? null : menuEl,
        setFiles (nextFiles) {
            files = nextFiles.map((file, index)=>({
                    ...file,
                    id: index
                }));
            nextId = files.length;
            sheetArtRequested = false;
            renderFiles();
            rollMeta();
            refreshLabel();
        },
        destroy () {
            instances.delete(instance);
            resizeObserver.disconnect();
            window.clearTimeout(entranceTimer);
            cancelAnimationFrame(frame);
            root.remove();
        }
    };
    instances.add(instance);
    ensureListeners();
    return instance;
}
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_1ls4wgc-ebkuh._.js.map