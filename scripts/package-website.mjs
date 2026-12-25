// Build the same React app for a web server, a browser-only/offline ZIP and a
// source hand-off. This is an explicit local tool, not a public filesystem API.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import JSZip from 'jszip';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const all = process.argv.includes('--all');
const webOnly = process.argv.includes('--web-only');
const read = file => readFile(file, 'utf8');
const digest = data => createHash('sha256').update(data).digest('hex');
const web = ['web/book-storage.js', 'web/book-storage.css', 'web/book.svg', 'web/credits.txt'];
const formats=['wide','portrait'];
const clips=formats.map(name=>`public/splash/${name}.mp4`);
const videoReady=clips.every(clip=>existsSync(clip));
const production=['README.md','requirements.txt','book.py','studio.py','kingdom.py','render.py','maps.py','lettering.py','sound.py','finish.py','encode.py','library.jpg','portrait.jpg','map.webp','cover.webp','stars.jpg'].map(f=>`film/${f}`);
const approvedSources = [
  ...clips,
  '.env.example', '.gitignore', '.vercelignore', 'README.md', 'index.html', 'package.json', 'package-lock.json',
  'tsconfig.json', 'vercel.json', 'next.config.ts', 'eslint.config.mjs', 'postcss.config.mjs', 'drizzle.config.ts',
  'scripts/archive-integrity.json', 'scripts/build-library.mjs', 'scripts/verify-library.mjs', 'scripts/package-website.mjs',
  'FILES.md', 'public/book.svg', 'public/icon.png', 'src/app/icon.png', 'public/robots.txt', 'public/library/README.txt',
  'original-repo/README.md', 'public/library/manifest.json', 'src/standalone.tsx', 'src/data/library.json',
  'src/app/layout.tsx', 'src/app/page.tsx', 'src/app/globals.css', 'src/app/stages.css', 'src/app/splash.css',
  'src/app/api/health/route.ts', 'src/app/api/keeps/route.ts', 'src/db/index.ts', 'src/db/schema.ts',
  ...['library','world','types','media','zip','splashTimeline'].map(x=>`src/lib/${x}.ts`),
  ...['dusk','night','day','cinema-title'].map(x=>`src/art/${x}.css`),
  ...formats.flatMap(layout=>['cover','leaf','town'].map(x=>`src/art/cinema-${layout}-${x}.css`)),
  ...['App.tsx','Btn.tsx','Shelf.tsx','WebsiteFiles.tsx','useKeeps.ts','IllustratedStage.tsx','Splash.tsx'].map(x=>`src/components/${x}`),
  ...['Books.tsx','GiantBook.tsx','Paper.tsx','Viewer.tsx','World.tsx','SplashScene.tsx','bookArt.ts','bookMaterial.ts'].map(x=>`src/components/scene/${x}`),
];

async function bundle() {
  await mkdir('web',{recursive:true});
  const result = await build({
    entryPoints:['src/standalone.tsx'], outfile: web[0], bundle:true, platform:'browser', format:'iife',
    metafile:true, jsx:'automatic', minify:true, legalComments:'inline', target:'es2020',
    define:{'process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_BOOK_FILM':JSON.stringify(videoReady?'on':'off')},
    loader: {'.woff2':'dataurl','.woff':'dataurl','.svg':'dataurl'},
    plugins: [{
      name: 'standalone-styles',
      setup(builder) {
        builder.onLoad({filter:/globals\.css$/}, async ({path}) => ({
          loader: 'css', contents: (await read(path)).replace(/@import "tailwindcss" source\("\.\."\);/, '@import "tailwindcss/preflight.css";'),
        }));
      },
    }],
  });
  await copyFile('public/book.svg',web[2]);
  const licenses = new Set();
  for (const path of Object.keys(result.metafile.inputs)) {
    const name = path.split('node_modules/').pop();
    if (name!==path) licenses.add(name.split('/').slice(0,name.startsWith('@') ? 2 : 1).join('/'));
  }
  const credits = ['Book Storage · Third-party notices. The book artwork remains the property of its respective rights holders.'];
  for(const name of [...licenses].sort()) {
    const dir = join('node_modules',name);
    const info=await read(join(dir,'package.json')).then(JSON.parse).catch(()=>null);
    if(!info) continue;
    const license=(await readdir(dir)).find(f=>/^licen[sc]e(\.|$)/i.test(f));
    credits.push(`${name} ${info.version} · ${info.license ?? ''}\n${license ? await read(join(dir,license)) : info.homepage ?? ''}`);
  }
  await writeFile(web[3],credits.join('\n\n---\n\n'));
  console.log('Standalone client built in web/');
}

async function saveArchive(zip, name) {
  const dest=`out/book-storage-${name}.zip`;
  await pipeline(zip.generateNodeStream({streamFiles:true,compression:'DEFLATE', compressionOptions:{level:6}}), createWriteStream(dest));
  const bytes=await readFile(dest);
  console.log(`${dest} · ${Object.keys(zip.files).length} files · ${(bytes.length/1e6).toFixed(2)} MB · SHA-256 ${digest(bytes)}`);
}
const add=(zip,path,content)=>zip.file(path,content,{createFolders:false, compression:/\.(?:webp|jpg|woff2|mp4)$/i.test(path)?'STORE':'DEFLATE'});

async function portable() {
  const [books,html]=await Promise.all([read('src/data/library.json').then(JSON.parse),read('index.html')]);
  const site=new JSZip();
  for(const path of web) add(site,path,await readFile(path));
  if (videoReady) for(const name of formats) add(site,`web/${name}.mp4`,await readFile(`public/splash/${name}.mp4`));
  const placeholder='<!-- portable-media -->';
  if (!html.includes(placeholder)) throw Error('Missing portable media insertion point');
  add(site,'index.html', html.replace(placeholder,'<script defer src="./web/library.js"></script>'));
  const encode=async rel => `data:image/${rel.endsWith('.webp')?'webp':'jpeg'};base64,${(await readFile('public/library/'+rel)).toString('base64')}`;
  const library={atlas:await encode('atlas.webp'),thumbs:{},group:{},files:{}};
  // Only the atlas and previews are needed at startup. The reader and ZIP
  // worker request the bigger originals on demand, also when using file://.
  let group=1, size=0, chunk={};
  const flush=()=>{
    if (!size) return;
    add(site,`web/media-${group}.js`,`Object.assign(window.bookStorageMedia.files,${JSON.stringify(chunk)});\n`);
    group++; chunk={};size=0;
  };
  for (const b of books) {
    const original=await encode(`${b.batch}/${b.file}`);
    const cover=await encode(`covers/${b.id}.webp`);
    if (size+original.length+cover.length>2_600_000) flush();
    library.thumbs[b.id]=await encode(`thumbs/${b.id}.webp`);
    library.group[b.id]=group;
    chunk[b.id]={cover,original};
    size+=original.length+cover.length;
  }
  flush();
  add(site,'web/library.js',`window.bookStorageMedia=${JSON.stringify(library)};\n`);
  const entries=Object.values(site.files);
  if (entries.length>=100) throw Error('Split into fewer packs for GitHub browser uploads.');
  for (const entry of entries) if ((await entry.async('uint8array')).length>=25*1024*1024) throw Error(`Too large for GitHub: ${entry.name}`);
  await saveArchive(site,'website');
}

async function writeInventory(paths, assetCount) {
  const folders = new Map();
  for (const file of [...paths,'PROJECT-FILES.txt'].sort()) {
    const split = file.lastIndexOf('/') + 1;
    const folder = file.slice(0,split) || './';
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder).push(file.slice(split));
  }
  const lines = [
    '# Book Storage file guide', '',
    `The full editable Project ZIP has **${paths.length+1} files**. This list is generated at packaging time, not from a live GitHub folder view.`, '',
    `- **Project ZIP:** all files below. See PROJECT-FILES.txt for the checksums of every other file.`,
    `- **GitHub ZIP:** ${approvedSources.length} source, film and setup files. The build retrieves the pinned covers, verifies the originals, and builds the ${assetCount} runtime images and the web bundle. It deliberately omits the large archive.`,
    '- **Website ZIP:** only index.html and the web/ folder. The images are bundled in web/library.js and the numbered media scripts for offline use. It has no server source.', '',
    'Run `node scripts/verify-library.mjs` to check the runtime library on disk. Use `node scripts/verify-library.mjs --repair --archive` to restore the shipped binaries and the complete historical archive. See README.md for hosting instructions.', '',
    '## Complete project, grouped by directory', '', '```text',
  ];
  for (const [folder, files] of folders) lines.push(folder,...files.map(f=>`  ${f}`));
  await writeFile('FILES.md',lines.join('\n')+'\n```\n');
}

async function complete() {
  const legacy=JSON.parse(await read('scripts/archive-integrity.json'));
  const runtime=JSON.parse(await read('public/library/manifest.json'));
  const paths=[...approvedSources, ...production, ...web, ...Object.keys(legacy).map(p=>`original-repo/${p}`),
    ...Object.keys(runtime.assets).map(p=>`public/library/${p}`)].sort();
  await writeInventory(paths,runtime.files);
  // Never recurse into the working tree. No .env, credentials, logs, database,
  // git metadata, extra files, dependencies or archives can enter by accident.
  const zip=new JSZip();
  const kit=new JSZip();
  const listing=[];
  for(const path of paths) {
    if(path.includes('..') || path.startsWith('/') || (/(^|\/)\.env/.test(path) && path!=='.env.example') || path.endsWith('.zip')) throw Error('Unexpected release path');
    const bytes=await readFile(path);
    if (path==='.env.example' && /DATABASE_URL=\S/.test(bytes.toString())) throw Error('Keep .env.example empty of credentials.');
    add(zip,path,bytes);
    if (approvedSources.includes(path)) add(kit,path,bytes);
    listing.push(`${digest(bytes)}  ${path}`);
  }
  const inventory=listing.join('\n')+'\n';
  await writeFile('PROJECT-FILES.txt',inventory);
  add(zip,'PROJECT-FILES.txt',inventory);
  await saveArchive(zip,'complete');
  // No generated site or original photos in this third variant: it is only
  // for a Next-capable host. The pre-build media check restores the library.
  if (Object.keys(kit.files).length>=100) throw Error('Too many files in web uploader kit');
  await saveArchive(kit,'github');
}

if (all && !videoReady) throw Error('Full packaging requires both intro MP4 files from the complete ZIP.');
if(!webOnly) execFileSync(process.execPath, ['scripts/verify-library.mjs', ...(all?['--archive']:[])],{stdio:'inherit'});
await bundle();
if(!webOnly) {
  await mkdir('out',{recursive:true});
  await portable();
  if(all) await complete();
}
