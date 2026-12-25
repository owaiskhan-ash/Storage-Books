// Run without flags for a read-only audit. Build/dev pass --repair to recover lost binaries.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile, stat, mkdir, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const root = fileURLToPath(new URL('../', import.meta.url));
const dest = join(root, 'public/library');
const original = join(root, 'original-repo');
const revision = '5c00f8c4e783ed69c34dbe786e7fe5209953d80a';
const backup = `https://codeload.github.com/owaiskhan-ash/Storage-Books/zip/${revision}`;
const folders = { night: '25th dec night', day: '25th december Day' };
const repair = process.argv.includes('--repair');
const auditArchive = process.argv.includes('--archive');
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
const known = await json(join(root, 'scripts/archive-integrity.json'));
const books = await json(join(root, 'src/data/library.json'));
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const manifestPath = join(dest, 'manifest.json');
const iconPath = join(root,'public/book.svg');
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="13" fill="#0d233f"/><path d="M23 20C18 16 12 15 7 16v18c6-1 11 0 16 4zm2 0c5-4 11-5 16-4v18c-6-1-11 0-16 4z" fill="#ffcb4e"/><path fill="#fff4ce" d="m24 4 1.8 5.5L31 11l-5.2 1.6L24 18l-1.8-5.4L17 11l5.2-1.5z"/></svg>`;
// The file-panel export can also drop small source and text assets. Restore
// the application's own text assets without downloading or executing code.
const textAssets = new Map([
  ['.env.example', '# Optional. Leave empty for the bundled catalogue and browser-local favourites.\n# For PostgreSQL, set your private connection string in .env or your host\'s dashboard.\nDATABASE_URL=\n'],
  ['.gitignore', '# Dependencies\nnode_modules/\n.next/\nout/\nbuild/\nnext-env.d.ts\n*.tsbuildinfo\n.env\n.env.*\n!.env.example\n.vercel/\npublic/downloads/\n.shots/\n.tmp/\n*.log\n*.zip\n'],
  ['.vercelignore', '.env*\n.git/\n.next/\nnode_modules/\n*.tsbuildinfo\n*.log\n*.zip\npublic/downloads/\nout/\n.shots/\n.tmp/\nstorage-books-github/\n'],
  ['postcss.config.mjs', 'const postcssConfig = { plugins: { "@tailwindcss/postcss": {} } };\nexport default postcssConfig;\n'],
  ['eslint.config.mjs', 'import { defineConfig, globalIgnores } from "eslint/config";\nimport nextCoreWebVitals from "eslint-config-next/core-web-vitals";\nexport default defineConfig([...nextCoreWebVitals, globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "original-repo/**", "storage-books-github/**", "web/**", "public/downloads/**"])]);\n'],
  ['vercel.json', '{"$schema":"https://openapi.vercel.sh/vercel.json","framework":"nextjs","buildCommand":"npm run build"}\n'],
  ['public/robots.txt', 'User-agent: *\nAllow: /\n'],
  ['public/library/README.txt', 'Book Storage library assets\n===========================\n45 original JPEGs in night/\n44 original JPEGs in day/\n89 WebP previews in covers/\n89 WebP thumbnails in thumbs/\n1 3200 x 3600 cover sheet for 3D rendering: atlas.webp\nmanifest.json lists all 268 media paths, byte counts and SHA-256 values.\nUse node scripts/verify-library.mjs to check the library. Use --repair to restore missing files.\n'],
  ['original-repo/README.md', '# Historical Book Storage site\n\nThis is the earlier static folder UI. The full 120-file historical snapshot is preserved in the Project ZIP. The live 3D app is at the project root.\n\nRun node scripts/verify-library.mjs --repair --archive to restore historical files in the compact GitHub edition. Then enter this folder and run npm test.\n'],
]);
if (repair) for (const [name,contents] of textAssets) {
  const target = join(root,name);
  if (!await stat(target).then(f=>f.size>0,()=>false)) {
    await mkdir(dirname(target),{recursive:true});
    await writeFile(target,contents);
  }
}
if (repair && !await stat(iconPath).then(f=>f.size>0,()=>false)) {
  await mkdir(dest,{recursive:true});
  await writeFile(iconPath,svgIcon+"\n");
}
// The source file panel may strip PNGs too. Both icon locations use the same artwork.
for (const icon of ['public/icon.png','src/app/icon.png']) {
  const target = join(root,icon);
  if (repair && !await stat(target).then(f=>f.size>0,()=>false)) {
    const {default:sharp}=await import('sharp');
    await mkdir(dirname(target),{recursive:true});
    await sharp(iconPath).resize(256,256).png().toFile(target);
  }
}
const manifest = await json(manifestPath).catch(() => null);
const regenerate = process.argv.includes('--record');
const validOriginal = (file, hash) => readFile(file).then(b => sha256(b) === hash, () => false);
const originalPath = b => `${folders[b.batch]}/${b.file}`;
const runtimePath = b => `${b.batch}/${b.file}`;
if (!books.length || new Set(books.map(b=>b.id)).size !== books.length) throw Error('Empty or duplicate catalogue.');
for (const b of books) {
  if (!Object.hasOwn(folders,b.batch) || !/^[\w-]+$/.test(b.id) || !/^[\w .()-]+\.jpe?g$/i.test(b.file)) throw Error('Invalid book filename: ' + b.id);
}

async function recover(paths) {
  if (!paths.size) return;
  // Only the pinned, validated catalogue assets may be restored. Never run code from a download.
  const remote = [];
  for (const rel of paths) {
    if (!Object.hasOwn(known,rel) || rel.includes('..') || rel.startsWith('/')) throw Error(`Missing local asset: ${rel}`);
    const local = join(original,rel);
    if (await validOriginal(local,known[rel])) continue;
    const book = books.find(b=>originalPath(b) === rel);
    if (book && await validOriginal(join(dest,runtimePath(book)),known[rel])) {
      await mkdir(dirname(local),{recursive:true});
      await copyFile(join(dest,runtimePath(book)),local);
    } else remote.push(rel);
  }
  if (!remote.length) return;
  console.log(`Restoring ${remote.length} missing files from the verified Storage-Books snapshot ${revision.slice(0,7)}…`);
  const response = await fetch(backup, {signal: AbortSignal.timeout(90000)});
  if (!response.ok) throw Error(`Snapshot download returned HTTP ${response.status}. Use the complete project ZIP, including public/library/.`);
  const archive = await JSZip.loadAsync(await response.arrayBuffer(), {checkCRC32:true});
  const prefix = Object.keys(archive.files)[0].split('/')[0];
  for (const name of remote) {
    const item = archive.file(`${prefix}/${name}`);
    const bytes = item && await item.async('nodebuffer');
    if (!bytes || sha256(bytes)!==known[name]) throw Error(`Unverified file: ${name}`);
    const local=join(original,name);
    await mkdir(dirname(local),{recursive:true});
    // Do not replace edited source or scripts when restoring archive media.
    if (await stat(local).then(s=>s.size>0,()=>false)) throw Error(`Local ${name} differs from the snapshot. Move it aside before restoring.`);
    await writeFile(local,bytes);
  }
}

const files = ['atlas.webp', ...books.flatMap(b=>[runtimePath(b), `covers/${b.id}.webp`, `thumbs/${b.id}.webp`])];
async function inspect() {
  const invalid=[];
  const index={};
  const expected = new Map(books.map(b=>[runtimePath(b),b]));
  for (const file of files) {
    const bytes=await readFile(join(dest,file)).catch(()=>null);
    const book=expected.get(file);
    if (!bytes?.length || (book ? bytes.length!==book.bytes || bytes[0]!==255 || bytes[1]!==216 : bytes.toString('ascii',8,12)!=='WEBP')) {
      invalid.push(file); continue;
    }
    const hash=sha256(bytes);
    const pin = !regenerate && (manifest?.assets?.[file]?.sha256 ?? (book && known[originalPath(book)]));
    if (pin && pin!==hash) invalid.push(file);
    index[file]={ bytes:bytes.length, sha256:hash };
  }
  return {invalid,index};
}

const {invalid,index}=await inspect();
if (invalid.length && !repair) throw Error(`Missing or damaged: ${invalid.slice(0,4).join(', ')}. Run node scripts/verify-library.mjs --repair.`);
const originals=new Set(invalid.length ? books.map(originalPath) : []);
if (auditArchive) for(const [p,hash] of Object.entries(known)) {
  if (!await validOriginal(join(original,p),hash)) {
    if(!repair) throw Error('Archive mismatch: '+p);
    originals.add(p);
  }
}
if (repair) await recover(originals);
if (invalid.length) {
  // Never silently replace a different or expanded catalogue with a previous release.
  for (const book of books) {
    const path=originalPath(book);
    if (!known[path] || !await validOriginal(join(original,path),known[path])) throw Error(`Restore ${path} then run scripts/build-library.mjs explicitly.`);
  }
  const result=spawnSync(process.execPath, ['scripts/build-library.mjs',original],{cwd:root,stdio:'inherit'});
  if (result.status!==0) throw result.error || Error('Library rebuild failed');
} else {
  const summary={books:books.length,night:books.filter(b=>b.batch==='night').length,day:books.filter(b=>b.batch==='day').length,files:files.length};
  if (regenerate || (!manifest && repair)) {
    await writeFile(manifestPath,JSON.stringify({...summary,assets:index},null,2)+'\n');
  } else if (!manifest || Object.entries(summary).some(([key,value])=>manifest[key]!==value) || Object.keys(manifest.assets||{}).length!==files.length) {
    throw Error('Manifest mismatch. To record intentional changes, run node scripts/verify-library.mjs --record.');
  }
  if (!repair || regenerate) {
    const {default:sharp}=await import('sharp');
    for (const file of files) {
      const image=sharp(join(dest,file));
      const meta=await image.metadata();
      const target=file==='atlas.webp'?[3200,3600]:file.startsWith('thumbs/')?[464,576]:file.startsWith('covers/')?[928,1152]:null;
      if(target && (meta.width!==target[0] || meta.height!==target[1])) throw Error('Incorrect dimensions: '+file);
      await image.resize(8,8).raw().toBuffer();
    }
  }
  console.log(`Library verified: ${summary.books} books · ${summary.files} files${auditArchive ? ` · ${Object.keys(known).length} originals` : ''}.`);
}
