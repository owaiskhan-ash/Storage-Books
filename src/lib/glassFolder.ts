import { ART_PRESETS, fanSlot, hashString, paintArt, rng, type ArtRecipe } from "./folderArt";

const W = 340;
const H = 272;
const HEADROOM = 54;
const FRONT_TOP = 74;
const FRONT_H = H - FRONT_TOP;
const SHEET_W = 272;
const SHEET_H = 184;
const MAX_VISIBLE = 4;

const BACK_PATH =
  "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z";
const FRONT_PATH =
  "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 " +
  (FRONT_H - 22) +
  "A22 22 0 0 1 318 " +
  FRONT_H +
  "L22 " +
  FRONT_H +
  "A22 22 0 0 1 0 " +
  (FRONT_H - 22) +
  "Z";

export interface GlassFolderFile {
  name: string;
  meta?: string;
  path?: string;
  art?: string | ArtRecipe;
  image?: string;
  href?: string;
}

export interface GlassFolderMenuItem {
  label: string;
  danger?: boolean;
  onSelect?: () => void;
}

export interface GlassFolderOptions {
  label?: string;
  meta?: string | null;
  tone?: "light" | "dark";
  art?: string | ArtRecipe;
  seed?: number;
  image?: string | null;
  files?: GlassFolderFile[];
  action?: "add" | "more" | "none";
  onAdd?: (files: GlassFolderFile[]) => GlassFolderFile | void;
  onFilesChange?: (files: GlassFolderFile[]) => void;
  menu?: GlassFolderMenuItem[];
  labelPlacement?: "bottom-left" | "top-left" | "top-right";
  open?: boolean | null;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onFileSelect?: (file: GlassFolderFile, index: number) => void;
  appear?: boolean;
  appearDelay?: number;
}

export interface GlassFolderInstance {
  root: HTMLDivElement;
  label: string;
  isOpen: () => boolean;
  setOpen: (next: boolean) => void;
  setMenuOpen: (next: boolean) => void;
  readonly menuOpen: boolean;
  readonly entered: boolean;
  hitButton: HTMLButtonElement;
  keyButton: HTMLButtonElement | null;
  menuEl: HTMLDivElement | null;
  setFiles: (nextFiles: GlassFolderFile[]) => void;
  destroy: () => void;
}

let uidSeq = 0;

const instances = new Set<GlassFolderInstance>();
let listening = false;

function onDocumentKey(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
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

function onDocumentPointerDown(event: PointerEvent) {
  const target = event.target as Node | null;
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
  document.addEventListener("keydown", onDocumentKey);
  document.addEventListener("pointerdown", onDocumentPointerDown);
}

const svg = (markup: string) => {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = markup;
  return wrapper.firstElementChild!;
};

const ICON_PLUS =
  '<svg class="gf-glyph gf-glyph--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"></path></svg>';
const ICON_MORE =
  '<svg class="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="11" y="1.5" width="8" height="9" rx="3.4"></rect><rect x="21" y="1.5" width="8" height="9" rx="3.4"></rect></svg>';

function plural(number: number, singular: string, pluralForm = `${singular}s`): string {
  return `${number.toLocaleString("en")} ${number === 1 ? singular : pluralForm}`;
}

export function createGlassFolder(options: GlassFolderOptions = {}): GlassFolderInstance {
  const {
    label = "My Files",
    meta = null,
    tone = "light",
    art = "aurora",
    seed = 3,
    image = null,
    files: initialFiles = [],
    action = "more",
    onAdd = null,
    onFilesChange = null,
    menu = [],
    labelPlacement = "bottom-left",
    open: openProp = null,
    defaultOpen = false,
    onOpenChange = null,
    onFileSelect = null,
    appear = true,
    appearDelay = 0,
  } = options;

  const uid = `gf${(uidSeq += 1)}`;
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

  const stage = root.querySelector<HTMLDivElement>(".gf-stage")!;
  const backEl = root.querySelector<HTMLDivElement>(".gf-back")!;
  const artSlot = root.querySelector<HTMLDivElement>(".gf-art-slot")!;
  const frontEl = root.querySelector<HTMLDivElement>(".gf-front")!;
  const hitButton = root.querySelector<HTMLButtonElement>(".gf-hit")!;
  const titleEl = root.querySelector<HTMLSpanElement>(".gf-title")!;
  const metaEl = root.querySelector<HTMLSpanElement>(".gf-meta")!;
  const filesEl = root.querySelector<HTMLDivElement>(".gf-files")!;
  const keyButton = root.querySelector<HTMLButtonElement>(".gf-key")!;
  const menuEl = root.querySelector<HTMLDivElement>(".gf-menu")!;

  const glassEl = root.querySelector<HTMLDivElement>(".gf-front-glass")!;
  backEl.style.clipPath = `path('${BACK_PATH}')`;
  glassEl.style.clipPath = `path('${FRONT_PATH}')`;

  let files = initialFiles.map((file, index) => ({ ...file, id: index }));
  let nextId = files.length;
  let droppedId: number | null = null;
  let openState = defaultOpen;
  let menuOpen = false;
  let entered = !appear;
  let painted = false;
  let sheetArtRequested = false;
  let scale = 1;
  let lastWidth = 0;

  const isOpen = () => (openProp === null ? openState : openProp);
  const metaLine = () => meta ?? plural(files.length, "item");

  const withOpenState = (next: boolean) => {
    if (openProp === null) openState = next;
    root.toggleAttribute("data-open", next);
    hitButton.setAttribute("aria-expanded", String(next));
    hitButton.setAttribute("aria-label", `${next ? "Close" : "Open"} ${label}, ${metaLine()}`);
    filesEl.toggleAttribute("inert", !next);
    onOpenChange?.(next);
    if (next) paintSheetArt();
  };

  const setOpen = (next: boolean) => {
    if (next === isOpen()) return;
    withOpenState(next);
  };

  const setMenuOpen = (next: boolean) => {
    menuOpen = next;
    menuEl.toggleAttribute("data-open", next);
    keyButton.setAttribute("aria-expanded", String(next));
    menuEl.querySelectorAll<HTMLButtonElement>("[role=menuitem]").forEach((item) => {
      item.tabIndex = next ? -1 : 0;
      item.disabled = !next;
    });
    if (next) menuEl.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
  };

  const density = () =>
    Math.min(1.5, Math.max(1, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1)) * scale;

  const paintBack = () => {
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
    paintArt(art, seed, Math.round((W + 24) * d), Math.round((H + 24) * d), 0).then((source) => {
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
      requestAnimationFrame(() => canvas.setAttribute("data-ready", ""));
    });
  };

  function paintSheetArt() {
    if (sheetArtRequested) return;
    sheetArtRequested = true;
    filesEl.querySelectorAll<HTMLCanvasElement>("canvas.gf-sheet-art[data-art]").forEach((canvas) => {
      const d = Math.min(density(), 1.25);
      const recipe: string | ArtRecipe = canvas.dataset.recipe ? JSON.parse(canvas.dataset.recipe) : canvas.dataset.art!;
      paintArt(recipe, Number(canvas.dataset.seed), Math.round(SHEET_W * d), Math.round(SHEET_H * d), 1).then(
        (source) => {
          if (!source) return;
          canvas.width = source.width;
          canvas.height = source.height;
          canvas.style.width = `${SHEET_W}px`;
          canvas.style.height = `${SHEET_H}px`;
          canvas.style.maxWidth = "none";
          canvas.getContext("2d")?.drawImage(source, 0, 0);
          requestAnimationFrame(() => canvas.setAttribute("data-ready", ""));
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
          canvas.dataset.seed = String(hashString(file.name) % 997);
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
        [86, 92, 64, 88, 42].forEach((width) => {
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

      sheet.addEventListener("animationend", () => {
        if (file.id === droppedId) {
          droppedId = null;
          sheet.classList.remove("gf-sheet--drop");
        }
      });
      sheet.addEventListener("click", () => onFileSelect?.(file, index));
      const slotWrap = document.createElement("div");
      slotWrap.className = "gf-sheet-slot";
      slotWrap.setAttribute("role", "listitem");
      slotWrap.append(sheet);
      return slotWrap;
    });
    filesEl.replaceChildren(...nodes);
  }

  const refreshLabel = () => {
    titleEl.textContent = label;
    titleEl.title = label;
    metaEl.textContent = metaLine();
    hitButton.setAttribute("aria-label", `${isOpen() ? "Close" : "Open"} ${label}, ${metaLine()}`);
  };

  const rollMeta = () => {
    metaEl.textContent = metaLine();
    metaEl.style.animation = "none";
    void metaEl.offsetWidth;
    metaEl.style.animation = "";
  };

  const addFile = () => {
    const made = onAdd?.(files);
    const file = made || { name: `Untitled ${files.length + 1}`, meta: "Just now" };
    const id = nextId++;
    files = [...files, { ...file, id }];
    droppedId = id;
    renderFiles();
    rollMeta();
    frontEl.classList.remove("gf-front--bump");
    void frontEl.offsetWidth;
    frontEl.classList.add("gf-front--bump");
    keyButton.querySelector(".gf-glyph")?.remove();
    keyButton.append(svg(action === "add" ? ICON_PLUS : ICON_MORE));
    onFilesChange?.(files.map((item) => ({ name: item.name, meta: item.meta, path: item.path, art: item.art, image: item.image, href: item.href })));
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
    keyButton.setAttribute(
      "aria-label",
      action === "add" ? `Add a file to ${label}` : `More options for ${label}`,
    );
    if (action === "more") {
      keyButton.setAttribute("aria-haspopup", "menu");
      keyButton.setAttribute("aria-expanded", "false");
      keyButton.setAttribute("aria-controls", `gf-menu-${uid}`);
      menuEl.id = `gf-menu-${uid}`;
    }
    keyButton.addEventListener("click", () => {
      if (action === "add") addFile();
      else setMenuOpen(!menuOpen);
    });
  }

  const menuItems: GlassFolderMenuItem[] = [
    { label: isOpen() ? "Close folder" : "Open folder", onSelect: () => setOpen(!isOpen()) },
    ...menu,
  ];
  for (const [index, item] of menuItems.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "menuitem");
    button.className = `gf-menu-item${item.danger ? " gf-menu-item--danger" : ""}${index === 0 ? " gf-menu-item--lead" : ""}`;
    button.textContent = item.label;
    button.disabled = !menuOpen;
    button.addEventListener("click", () => {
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
  menuEl.addEventListener("keydown", (event) => {
    const items = [...menuEl.querySelectorAll<HTMLButtonElement>("[role=menuitem]")];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const go = (target: number) => {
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

  hitButton.addEventListener("click", () => {
    setMenuOpen(false);
    setOpen(!isOpen());
  });

  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const writeTilt = () => {
    frame = 0;
    root.style.setProperty("--gf-px", pointerX.toFixed(3));
    root.style.setProperty("--gf-py", pointerY.toFixed(3));
  };
  root.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = root.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    if (!frame) frame = requestAnimationFrame(writeTilt);
  });
  root.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (!frame) frame = requestAnimationFrame(writeTilt);
  });

  const fit = () => {
    const width = root.clientWidth;
    if (!width || Math.abs(width - lastWidth) < 0.5) return;
    lastWidth = width;
    scale = width / W;
    stage.style.transform = `translateY(${(HEADROOM * scale).toFixed(2)}px) scale(${scale.toFixed(5)})`;
  };
  const resizeObserver =
    typeof ResizeObserver === "undefined" ? { observe() {}, disconnect() {} } : new ResizeObserver(fit);
  resizeObserver.observe(root);
  fit();

  let entranceTimer = 0;
  if (!appear || typeof IntersectionObserver === "undefined") {
    entered = true;
    root.setAttribute("data-entered", "");
    paintBack();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        entranceTimer = window.setTimeout(() => {
          entered = true;
          root.setAttribute("data-entered", "");
          paintBack();
        }, appearDelay);
      },
      { threshold: 0.25, rootMargin: "120px" },
    );
    io.observe(root);
  }

  filesEl.toggleAttribute("inert", !isOpen());
  root.toggleAttribute("data-open", isOpen());
  if (isOpen()) {
    root.setAttribute("data-open", "");
    filesEl.removeAttribute("inert");
  }
  renderFiles();

  const instance: GlassFolderInstance = {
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
    keyButton: action === "none" ? null : keyButton,
    menuEl: action === "none" ? null : menuEl,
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
