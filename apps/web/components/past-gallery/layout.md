# Past Gallery layout spec

Stage = 16:9 canvas (1672 × 941 units, scaled to fit one viewport). The TARGET mockup is
1366 × 768 (same ratio); every number below was measured from it and converted to % of the stage.
Positions are absolute (no flex/grid in the cluster); height follows each frame's aspect ratio.

## Assets used

| Frame file | Colour | Postmark | Used by |
|---|---|---|---|
| jaipur.webp | red | JAIPUR (Hawa Mahal) | A, C, I/J |
| jodhpur.webp | blue | JODHPUR (fort) | B, D |
| elephant.webp | blue | RAJASTHAN (elephant) | E, G |
| palace.webp | red | palace | F |
| camel.webp | red | RAJASTHAN (camel) | H |
| udaipur-lake, chhatri, fort-sun, peacock | – | – | not in the TARGET (unused) |

Sky art: `scenery/moon-sky.webp` (keyed moon + clouds), `scenery/cloud.webp`.
Background: `background.webp` (grainy purple). Loose stamps are not used (none in the TARGET).

## Title / sky

- Title "PAST GALLERY": centred at 58% from left, 9% from top, ~34% wide; Rye, `#f2b84b`, hard `#e0306e` offset shadow.
- Moon: centre (29%, 10%), ~10% of stage width; pink clouds left of it, below/right of it, one after the title, one on the far-right edge.

## Cards

| Slot | Frame | left | top | width | height | rotate | z | Year | Photo |
|---|---|---|---|---|---|---|---|---|---|
| A | jaipur | 2.1% | 21.6% | 14.4% | 38.6% | -6° | 2 | 2021 | ref-2021.jpg |
| B | jodhpur | 18.1% | 24.7% | 24.5% | 28.7% | -4° | 7 | 2022 | ref-2022.jpg |
| C | jaipur | 44.4% | 20.2% | 15.7% | 42.1% | -1° | 10 | 2023 | ref-2023.jpg |
| D | jodhpur | 62.2% | 19.9% | 33.5% | 39.2% | 0° | 6 | 2024 | ref-2024.jpg |
| E | elephant | 1.3% | 69.4% | 16.0% | 28.5% | -1° | 3 | — | lanterns.jpg |
| F | palace | 18.6% | 67.0% | 25.0% | 31.3% | 1° | 2 | — | empty |
| G | elephant | 45.2% | 69.4% | 16.0% | 28.5% | 1° | 4 | — | empty |
| H | camel | 62.9% | 63.1% | 19.9% | 35.7% | 4° | 8 | — | crowd-phones.jpg |
| I/J | jaipur | 85.2% | 56.5% | 15.7% | 42.1% | -3° | 5 | 2025 | ref-2025.jpg |

Notes
- Cards were scaled down ~10% and re-spaced so neighbours only just touch; both rows sit near the stage bottom (no dead band).
- The TARGET's far-right card (I) and the small "J" card are one card in the mockup (a Jaipur frame that bleeds off the right edge, postmark top-right), so they are a single card labelled 2025.
- F and G have no matching photo, so their windows are empty.
- The stage clips at the section edge (no horizontal scrollbar).
- Below 900px the cluster becomes a scroll-snap carousel with ±2° max rotation and dot indicators.
