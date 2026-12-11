# Failed / skipped books — 12 dec Day

The titles below did not get a generated marketing image. Each one is uploaded to this
folder exactly as received, unchanged, as `NN-<slug>-original.jpg`.

| NN | Title | Source photo | Uploaded as-is | Reason |
|----|-------|--------------|----------------|--------|
| 05 | Walt Disney's Mary Poppins (A Treasure Cove Story) | IMG20261205102451.jpg | `05-mary-poppins-original.jpg` | Content-filter decline. The one permitted retry (reference image, IP names stripped) could not run because the 10-image generation limit for that turn had been reached. |
| 10 | Despicable Me 3 Deluxe Picture Book (Centum) | IMG20261205102548.jpg | `10-despicable-me-3-deluxe-picture-book-original.jpg` | Content-filter decline. The one permitted retry (reference image, IP names stripped) could not run because the 10-image generation limit for that turn had been reached. |
| 11 | With Maxi and Mini in Muffinland (The Muffin Family Picture Bible) | IMG20261205102604.jpg | `11-maxi-and-mini-in-muffinland-original.jpg` | 10-image generation limit reached for that turn; the one permitted retry was also blocked by the limit. |
| 12 | Don't Rain on my Pug-Rade (Puppy Dog Pals, A Treasure Cove Story) | IMG20261205102617.jpg | `12-dont-rain-on-my-pug-rade-original.jpg` | 10-image generation limit reached for that turn; the one permitted retry was also blocked by the limit. |
| 25 | Thumper's Fluffy Tail (Disney Bunnies, A Touch-and-Feel Book) | IMG20261205102909.jpg | `25-thumpers-fluffy-tail-original.jpg` | Content-filter decline even with the real cover as the reference image. The one permitted retry could not run because the 10-image generation limit for that turn had been reached. |
| 47 | The Icy Journey (Disney Frozen) | IMG20261205103916.jpg | `47-the-icy-journey-original.jpg` | Content-filter decline with the real cover as the reference image, twice (first attempt and the one permitted retry with rewritten wording). Skipped permanently. |

## Skip list (do not regenerate these in this batch)

- Walt Disney's Mary Poppins — content filter decline
- Despicable Me 3 Deluxe Picture Book — content filter decline
- With Maxi and Mini in Muffinland — generation limit
- Don't Rain on my Pug-Rade — generation limit
- Thumper's Fluffy Tail — content filter decline
- The Icy Journey — content filter decline (twice, including the reference-image retry)

Previously deferred for the per-turn limit and now completed: Bears in Beds (43),
Aesop's Funky Fables (44), Roar: A Big-mouthed Book of Sounds (45),
Mouse's First Christmas (46).

No book was generated twice.

## Cover fidelity note

From NN 23 onward every marketing image is generated with the real cover photo passed as a
reference image, and the prompt instructs the model to keep the printed cover unchanged
(same title lettering, artwork, layout, badges and colours) — only straightening the book
upright, brightening it slightly and adding the studio scene around it.
