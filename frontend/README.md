# Glass folders — React / shadcn copy

The Book Storage site is a static, dependency-free archive (`index.html` + `site/`),
so the "Glass Folder Cards" component was integrated twice:

| Where | What | Why |
| --- | --- | --- |
| `site/glass-folder.js`, `site/glass-folder.css`, `site/folder-art.js` | The same object model in plain DOM, used by the live grid | The site ships with no build step, no bundler and no framework |
| `frontend/components/ui/glass-folder-cards.tsx` | The canonical React + TypeScript component | For a shadcn/Tailwind/TS app (or if the archive is ever ported) |

Both share the geometry, the behaviour and the generated artwork; the DOM
version drops the React wrapper and adds a `ResizeObserver` so a folder fills
whatever column it lands in.

## Using the React version

This repository root is not a Next.js project, so there is no `package.json`
for it to hook into. The component needs a shadcn project; `frontend/` carries
the config it expects (`components.json`). To stand one up:

```bash
npx create-next-app@latest my-archive --typescript --tailwind --eslint --app --src-dir=false
cd my-archive
npx shadcn@latest init          # style: new-york, base colour: neutral, CSS variables: on
```

Then copy the two files in, keeping the default `@/*` alias:

```bash
cp ../frontend/components/ui/glass-folder-cards.tsx       components/ui/
cp ../frontend/components/ui/glass-folder-cards-demo.tsx  components/ui/
```

`components.json` from `frontend/` documents the exact aliases and Tailwind
entry points the component was written against. If your app uses a different
`components` alias, keep the `ui` folder under it — the component's import path
(`@/components/ui/glass-folder-cards`) and the shadcn CLI both assume that
location, and `npx shadcn@latest add` writes there too.

Why `/components/ui` specifically:

- shadcn's CLI resolves `aliases.ui` (default `@/components/ui`) and installs
  every registry component there; a component kept elsewhere will not be found
  by later `add` / `diff` / `update` runs.
- The demo imports through the alias, so the folder must be on the TS path.
- Tailwind scans `components/**` by default, so primitives in `ui/` always have
  their classes generated.

No extra dependencies: the component imports only `react` and `react-dom` (via
the app), generates its own artwork in a canvas, and ships its CSS inside the
component. `lucide-react` is configured in `components.json` for icons added
later, but this component draws its own `+` and `···` glyphs, so it needs none.
