# Leaky Roof Lullaby

It is raining in, and she cannot sleep. Catch the drops until they sing.

Every leak in the roof drips in its own rhythm. Whatever stands under it turns the drop into a note: a big pot is low, a coffee cup is high, and every vessel climbs as it fills. Give each paper lantern the note it asks for, carry pots from leak to leak between two drops, and pour them out before they run over. When enough drops were right, she sleeps, and the band that joined in along the way plays on for a moment.

Eight nights, about seven minutes, in the browser.

## How to play

| | Mouse or touch | Keyboard |
|---|---|---|
| Move a vessel | drag it | arrow keys or `1` to `9`, `Space` to pick up and put down |
| Pour it out | click or tap it | `Enter` |
| Sound | button | `M` |

The number and the colour on a vessel show its note right now. The lantern shows the note the leak wants. A drop on the bare floor wakes her a little. Nothing can be lost, it only takes longer.

## How it is made

- **The rain is the clock.** The rules (`src/rules.js`) run in steps of 0.29 seconds on the time of the audio hardware; pictures follow the sound, not the other way round.
- **Everything you hear is synthesised** in the browser: rain, drops, pots, glasses and the band. Only the whispering voice is a set of files.
- **Everything you see is code:** Three.js, a small shader for the night outside, no image files.
- **Every night can be won by a slow hand.** `npm test` lets a calm player with one move per second finish all eight; `e2e/play.mjs nights` does the same with a real mouse in a real browser.

## Run it

```
npm install
npm run dev
npm test
```

## Use of AI

Idea, nights, text, code and sound were made with Claude Code (Anthropic). The voice is Kokoro-82M (`af_nicole`, Apache 2.0), generated on a local computer with `tools/voices.py`. No image or music generator was used.

## Licence

MIT. Fonts: Literata and Caveat (SIL Open Font License). Three.js: MIT.
