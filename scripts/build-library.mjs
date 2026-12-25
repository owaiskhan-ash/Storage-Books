// Usage: node scripts/build-library.mjs <path to a Storage-Books checkout>
// Copies the original images, makes web-sized covers + one GPU atlas, and writes src/data/library.json.
import { readdir, mkdir, copyFile, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const root = process.argv[2];
if (!root) throw new Error("Pass the path to a Storage-Books checkout.");
const BATCHES = [
  { slug: "night", folder: "25th dec night" },
  { slug: "day", folder: "25th december Day" },
];
// Some night files are named after a different book, so these titles are read off the printed covers.
const T = {
  night: {
    "add-and-subtract": "Add & Subtract", "arara-macaw": "Arara the Macaw",
    "crash-bang-thud": "Things to Make and Do for Christmas", "day-the-crayons-came-home": "The Grumpy Fairies",
    "disney-on-the-farm": "Disney On the Farm", "down-on-the-farm-sheep": "Down on the Farm: Sheep",
    "eric-carle-count": "Eric Carle: Learn to Count!", "first-dinosaurs": "Mr. Men: Trip to the Moon",
    "grandma-loves-me": "Crash, Bang, Thud!", "grumpy-fairies": "Penguin's Holiday",
    "hansel-and-gretel": "Hansel and Gretel", "hyde-and-squeak": "Hyde and Squeak",
    "i-love-you-little-monster": "What's a Christmas?", "let-it-snow": "Let It Snow!", "little-beaver": "The Little Beaver",
    "little-miss-stubborn-holiday": "I Love You, Little Monster", "maisie-space-invader": "Christmas Fun",
    "michael-recycle-space-cat": "Michael Recycle Meets Borat the Space Cat", "mike-the-knight-favour": "The Snow Queen",
    "mlp-look-find": "My Little Pony: Look and Find", "mr-men-trip-to-the-moon": "Where's Wally? In Hollywood",
    "night-before-christmas": "The Night Before Christmas", "no-bears": "Little Miss Stubborn and the Unexpected Holiday",
    "not-my-sloth": "That's Not My Sloth…", "penguins-holiday": "Grandma Loves Me",
    "queens-orang-utan": "The Queen's Orang-Utan", "santa-sack": "Santa", "skipping-rope-snake": "The Skipping-Rope Snake",
    "smartest-giant-in-town": "Mike the Knight and the Fluttering Favour", "snap-shark": "Snap!", "snow-queen": "The Snow Queen",
    "stripy-horse": "Stripy Horse: Just for You!", "thomas-fogman": "Thomas and the Fogman",
    "unicorns-friends-abc": "The First Dinosaurs", "usborne-christmas-fun": "No Bears",
    "usborne-christmas-make-do": "The Queen's Orang-Utan", "we-love-sing-along": "We Love to Sing Along!",
    "whats-a-christmas": "Unicorns and Friends ABC", "wheres-wally-hollywood": "Maisie and the Space Invader",
  },
  day: {
    "always-in-my-heart": "Always in My Heart", "are-you-there-little-bat": "Are You There Little Bat?",
    "baby-gund-colors": "Baby Gund: Colors", "baby-loves-fall": "Baby Loves Fall!", "baby-woof-woof": "Baby Woof Woof!",
    "barbie-what-shall-i-be": "Barbie: What Shall I Be?", "bedtime-for-little-digger": "Bedtime for Little Digger",
    "bill-and-ben-wheres-whimsy": "Bill and Ben: Where's Whimsy?", "billy-and-the-big-new-school": "Billy and the Big New School",
    "brother-bear-koda-in-the-snow": "Brother Bear: Koda in the Snow", "clara-the-cookie-fairy": "Clara the Cookie Fairy",
    "doras-spooky-halloween": "Dora's Spooky Halloween", "ducky-ducky-likes-to-moo": "Ducky Ducky Likes to Moo",
    "everybody-needs-a-buddy": "Everybody Needs a Buddy", "grumpy-monster-is-coming-for-dinner": "Grumpy Monster Is Coming for Dinner",
    "hello-ocean-friends": "Hello, Ocean Friends", "how-to-be-a-big-brother": "How to Be a Big Brother",
    "i-love-you-stinky-face": "I Love You, Stinky Face", "ill-never-let-you-go": "I'll Never Let You Go", "it-wasnt-me": "It Wasn't Me!",
    "kisses-and-wishes": "Kisses and Wishes", "maisys-first-clock": "Maisy's First Clock", "my-bum-is-so-noisy": "My Bum Is So Noisy!",
    "peekaboo-i-love-you": "Peekaboo, I Love You", "pop-up-peekaboo-pumpkin": "Pop-Up Peekaboo! Pumpkin",
    "red-yellow-blue-bunny": "Red, Yellow, Blue, Bunny", "roar-roar-baby": "Roar, Roar, Baby!",
    "star-trek-my-first-book-of-space": "Star Trek: My First Book of Space",
    "team-umizoomi-little-first-look-and-find": "Team Umizoomi: Look and Find", "the-emperors-new-clothes": "The Emperor's New Clothes",
    "the-life-of-a-little-cardboard-box": "The Life of a Little Cardboard Box", "the-terrible-greedy-fossifoo": "The Terrible Greedy Fossifoo",
    "this-is-my-book": "This Is My Book", "upsy-daisy-ooh-pretty-flower": "Upsy Daisy: Ooh, Pretty Flower!",
    "wheres-the-poo": "Where's the Poo?", "who-am-i-baby-animals": "Who Am I? Baby Animals",
  },
};
const caps = (s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const pub = path.resolve("public/library");
await mkdir(`${pub}/covers`, { recursive: true });
await mkdir(`${pub}/thumbs`, { recursive: true });

const books = [];
for (const { slug: batch, folder } of BATCHES) {
  await mkdir(`${pub}/${batch}`, { recursive: true });
  const names = (await readdir(path.join(root, folder))).filter((n) => /\.jpe?g$/i.test(n)).sort();
  for (const file of names) {
    const src = path.join(root, folder, file);
    const key = file.replace(/^-|(-marketing)?\.jpe?g$/gi, "");
    const id = `${batch}-${key}`;
    await copyFile(src, `${pub}/${batch}/${file}`);
    const img = sharp(src).rotate();
    await img.clone().resize(928, 1152, { fit: "cover" }).webp({ quality: 80 }).toFile(`${pub}/covers/${id}.webp`);
    await img.clone().resize(464, 576, { fit: "cover" }).webp({ quality: 74 }).toFile(`${pub}/thumbs/${id}.webp`);
    const { dominant: d } = await img.clone().resize(200, 200).extract({ left: 40, top: 40, width: 120, height: 120 }).toBuffer().then((b) => sharp(b).stats());
    books.push({
      id, batch, file, title: T[batch][key] ?? caps(key), bytes: (await stat(src)).size,
      color: "#" + [d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, "0")).join(""),
    });
  }
}
const COLS = 10, ROWS = 9, W = 320, H = 400;
if (books.length > COLS * ROWS) throw new Error("Atlas is full: raise COLS/ROWS here and in src/lib/world.ts.");
const tiles = await Promise.all(books.map(async (b, i) => ({
  input: await sharp(`${pub}/covers/${b.id}.webp`).resize(W, H, { fit: "fill" }).toBuffer(),
  left: (i % COLS) * W, top: Math.floor(i / COLS) * H,
})));
await sharp({ create: { width: COLS * W, height: ROWS * H, channels: 3, background: "#222" } })
  .composite(tiles).webp({ quality: 80 }).toFile(`${pub}/atlas.webp`);
await writeFile("src/data/library.json", JSON.stringify(books, null, 1));
console.log(books.length, "books");
execFileSync(process.execPath, ["scripts/verify-library.mjs", "--record"], { stdio: "inherit" });
