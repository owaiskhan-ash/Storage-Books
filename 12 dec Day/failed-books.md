# Failed / skipped books — 12 dec Day

The titles below did not get a generated marketing image. Each one is uploaded to this
folder exactly as received, unchanged, as `NN-<slug>-original.jpg`.

| NN | Title | Source photo | Uploaded as-is | Reason |
|----|-------|--------------|----------------|--------|
| 05 | Walt Disney's Mary Poppins (A Treasure Cove Story) | IMG20261205102451.jpg | `05-mary-poppins-original.jpg` | Content-filter decline. The one permitted retry (reference image, IP names stripped) could not run because the 10-image generation limit for that turn had been reached. |
| 10 | Despicable Me 3 Deluxe Picture Book (Centum) | IMG20261205102548.jpg | `10-despicable-me-3-deluxe-picture-book-original.jpg` | Content-filter decline. The one permitted retry (reference image, IP names stripped) could not run because the 10-image generation limit for that turn had been reached. |
| 11 | With Maxi and Mini in Muffinland (The Muffin Family Picture Bible) | IMG20261205102604.jpg | `11-maxi-and-mini-in-muffinland-original.jpg` | 10-image generation limit reached for that turn; the one permitted retry was also blocked by the limit. |
| 12 | Don't Rain on my Pug-Rade (Puppy Dog Pals, A Treasure Cove Story) | IMG20261205102617.jpg | `12-dont-rain-on-my-pug-rade-original.jpg` | 10-image generation limit reached for that turn; the one permitted retry was also blocked by the limit. |
| 25 | Thumper's Fluffy Tail (Disney Bunnies, A Touch-and-Feel Book) | IMG20261205102909.jpg | `25-thumpers-fluffy-tail-original.jpg` | Content-filter decline even with the real cover as the reference image. The one permitted retry (reference image, IP names stripped) could not run because the 10-image generation limit for that turn had been reached. |
| 43 | Bears in Beds (Shirley Parenteau) | IMG20261205103842.jpg | `43-bears-in-beds-original.jpg` | Deferred: 10-image generation limit reached for this turn. Not a content-filter decline — generate in the next batch. |
| 44 | Aesop's Funky Fables (Vivian French and Korky Paul) | IMG20261205103849.jpg | `44-aesops-funky-fables-original.jpg` | Deferred: 10-image generation limit reached for this turn. Not a content-filter decline — generate in the next batch. |
| 45 | Roar: A Big-mouthed Book of Sounds (My Little World) | IMG20261205103856.jpg | `45-roar-big-mouthed-book-of-sounds-original.jpg` | Deferred: 10-image generation limit reached for this turn. Not a content-filter decline — generate in the next batch. |
| 46 | Mouse's First Christmas (Lauren Thompson) | IMG20261205103906.jpg | `46-mouses-first-christmas-original.jpg` | Deferred: 10-image generation limit reached for this turn. Not a content-filter decline — generate in the next batch. |
| 47 | The Icy Journey (Disney Frozen) | IMG20261205103916.jpg | `47-the-icy-journey-original.jpg` | Deferred: 10-image generation limit reached for this turn. Not a content-filter decline — generate in the next batch. |

## Skip list (do not regenerate these in this batch)

- Walt Disney's Mary Poppins — content filter decline
- Despicable Me 3 Deluxe Picture Book — content filter decline
- With Maxi and Mini in Muffinland — generation limit
- Don't Rain on my Pug-Rade — generation limit
- Thumper's Fluffy Tail — content filter decline

## Deferred — generate in the next batch

These five were never actually generated (the tool blocked the calls), so they are NOT on
the skip list. Replace the `-original.jpg` files with `-marketing.jpg` versions when the
per-turn image limit resets:

- 43 Bears in Beds
- 44 Aesop's Funky Fables
- 45 Roar: A Big-mouthed Book of Sounds
- 46 Mouse's First Christmas
- 47 The Icy Journey

No book was generated twice.

## Cover fidelity note

From NN 23 onward every marketing image is generated with the real cover photo passed as a
reference image, and the prompt instructs the model to keep the printed cover unchanged
(same title lettering, artwork, layout, badges and colours) — only straightening the book
upright, brightening it slightly and adding the studio scene around it.
