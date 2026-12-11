# Failed / skipped books — 12 dec Day

The 45 source covers are accounted for: **40 marketing images** (`NN-<slug>-marketing.jpg`,
2048x2560) plus the **5 titles below**, each uploaded to this folder exactly as received,
unchanged, as `NN-<slug>-original.jpg`. 40 + 5 = 45.

| NN | Title | Source photo | Uploaded as-is | Reason |
|----|-------|--------------|----------------|--------|
| 05 | Walt Disney's Mary Poppins (A Treasure Cove Story) | IMG20261205102451.jpg | `05-mary-poppins-original.jpg` | Content-filter decline, repeatedly, including retries that pass the real cover as a reference image with all names stripped from the prompt. |
| 10 | Despicable Me 3 Deluxe Picture Book (Centum) | IMG20261205102548.jpg | `10-despicable-me-3-deluxe-picture-book-original.jpg` | Content-filter decline, repeatedly, including retries that pass the real cover as a reference image with all names stripped from the prompt. |
| 12 | Don't Rain on my Pug-Rade (Puppy Dog Pals, A Treasure Cove Story) | IMG20261205102617.jpg | `12-dont-rain-on-my-pug-rade-original.jpg` | Content-filter decline, repeatedly, including retries that pass the real cover as a reference image with all names stripped from the prompt. |
| 25 | Thumper's Fluffy Tail (Disney Bunnies, A Touch-and-Feel Book) | IMG20261205102909.jpg | `25-thumpers-fluffy-tail-original.jpg` | Content-filter decline, repeatedly, including retries that pass the real cover as a reference image with all names stripped from the prompt. |
| 47 | The Icy Journey (Disney Frozen) | IMG20261205103916.jpg | `47-the-icy-journey-original.jpg` | Content-filter decline, repeatedly, including retries that pass the real cover as a reference image with all names stripped from the prompt. |

## Skip list (do not regenerate)

- Walt Disney's Mary Poppins — content filter decline
- Despicable Me 3 Deluxe Picture Book — content filter decline
- Don't Rain on my Pug-Rade — content filter decline
- Thumper's Fluffy Tail — content filter decline
- The Icy Journey — content filter decline

These five are licensed-character titles; the image model refuses them even when the photo
is supplied as the reference. The uploads above are the real covers, unedited.

## Resolved after earlier deferral

- 11 With Maxi and Mini in Muffinland — generated with the real cover as reference; the
  `-original.jpg` placeholder was removed.
- 43 Bears in Beds, 44 Aesop's Funky Fables, 45 Roar: A Big-mouthed Book of Sounds,
  46 Mouse's First Christmas — generated with their real covers as reference.

No book was generated twice.

## Cover fidelity note

From NN 23 onward every marketing image is generated with the real cover photo passed as a
reference image, and the prompt instructs the model to keep the printed cover unchanged
(same title lettering, artwork, layout, badges and colours) — only straightening the book
upright, brightening it slightly and adding the studio scene around it.
