# How a case is made

Every case is one folder, and every folder holds the same six files. The engine never
reads a case by name: it is handed a `Case` (the shape in `types.ts`) and draws it. So a
new case is a new folder and two lines in `index.ts`, and nothing else in the tree changes.

## The six files

The same six, in every case, each with one job.

| file | what it holds | what it exports |
| --- | --- | --- |
| `room.ts` | the room itself: walls, floor, light, the furniture, where a tap lands on each thing | `buildRoom()` returning a `Room` |
| `data.ts` | the room's words: every spot, every witness and their questions, the people and the pieces she can accuse with, the red lines, the victim, the words the ink spells, what must be heard before an accusation | `SPOTS`, `WITNESSES`, `PEOPLE`, `EVIDENCE`, `RED_LINES`, `VICTIM`, `WORDS`, `BEFORE_ACCUSE`, and `SpotId`; optionally one more group of spots for the case's own mechanic (`MIRROR_CARD`, `EXTRA`) |
| `journal.ts` | what the case book knows: the timeline, the open questions, the suspects, how evidence is grouped, the lines the room says over her shoulder | `TIMELINE`, `QUESTIONS`, `SUSPECTS`, `EVIDENCE_GROUPS`, `WHISPERS` |
| `brief.tsx` | the page she reads before she walks in | `Brief` |
| `ending.tsx` | the page she reads once the case is closed | `Ending` |
| `index.ts` | the case assembled: its number, its titles, its own words for the place, its whisper binding, its data and its journal | one `Case`, named `caseOne` … `caseEight` |

`index.ts` is the only file that touches the others, and it is the only file the registry
imports. Nothing in a case imports another case.

## The four shared files beside the folders

- `types.ts` is the contract: what a `Case`, a `Spot`, a `Witness`, a `Question` and a
  journal line have to look like. Read it before writing a case. It may not name any case.
- `index.ts` is the registry: `CASES` (the list, with each case's number, title and whether
  it is open), `CHAIN` (the order the doors open in) and `BUILT` (which cases exist).
- `whispers.ts` is the one rule every case shares: how many pieces she has found decides
  which whisper line is due. The lines are the case's; the rule is not.
- `inkCheck.ts` measures the red ink of every case: whether the room offers a slot for the
  name and for each word, whether two slots sit on top of each other, which way each slot
  faces, and whether a slot is painted inside something solid. The last one reads the room's
  `solids`, so a room must declare its door leaves and plates there. It runs with `?ink=1` on
  the page, or from a script that can load TypeScript and JSX: it imports the registry, which
  imports every case's `brief.tsx` and `ending.tsx`, so plain node cannot load it, and `tsx`
  or a small esbuild bundle can. It is the first thing to run after changing a room's `decals`.

## What each case does differently

Every case is the same six files; these are the places where they differ, so a reader knows
what to look for when opening one.

| case | its own mechanic | its set piece | its extra spots |
| --- | --- | --- | --- |
| 1, the locked flat | the red ink on the wall, wiped by hand | the ink reads once the flat has given up what it kept | none |
| 2, the shop | the clock that runs ahead, and a timeline she has to correct | the shop's back light | none |
| 3, the studio | the mirror: one thing is only readable through it | the safelight in the darkroom | the card behind the counter |
| 4, the flat above a street | sound: a shower heard in a building with no water | the bulb over the basin | the notice on the building door, the basin |
| 5, the workshop | the confession: every claim in it is a line the journal holds against a spot | the yard light over the gate | the order book, the insurance paper |
| 6, the washing room | the burial book: every line of the funeral is written in a hand, and one hand is not his | the bulb over the grave | the coat with the notebook sewn into its lining, the clothes he died in |

A case's extra spots are tappable and have their own note, and they are not counted in the
`SPOTS` total that the journal and the progress line use.

## Adding a case

1. Make `src/cases/case-0N/` and write the six files. The cheapest way is to copy the
   folder next to it and replace what is inside, keeping the file names and the export
   names exactly as they are.
2. In `src/cases/index.ts`, add the import and the entry in `BUILT`.
3. In `CASES`, set the case's title and `open: true`. In `CHAIN`, put its number where it
   should open in the order.
4. Build, and walk the case from the door to its ending before calling it done.

## Rules a case has to hold to

- **Its words stay in its folder.** No place, person or object of a case is named anywhere
  outside `src/cases/`. A screen that needs to name the room reads `placeName`,
  `roomWord` or `returnLabel` from the case. See the Language section of the root README.
- **The engine learns nothing.** If a case needs something the room cannot do yet, that is a
  change to `src/engine/`, written in the engine's own vocabulary, with no case fact in it.
- **Every spot has something to say at every stage.** A spot that answers only later still
  answers before that: a gate names the person she has not talked to yet, never the fact she
  has not found.
- **A spot's tappable box is what is drawn.** The box in `room.ts` covers the object as it
  appears, and two boxes that overlap are separated in space, never by who wins a tap.
- **The journal is unlocked by the room, not by the clock.** A line waits on a spot she has
  looked at or an answer she has heard (`needs`), and a timeline entry that is only true
  later carries the proof that corrects it (`corrected`, `correctedNeeds`).
