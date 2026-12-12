# RED INK

A first-person investigation game that runs in the browser. It is played on a phone,
works offline, and is meant to be wrapped as an Android app later. The player stands in
a room, turns it with a thumb, walks with one thumb, and reads what the room says.

Six cases are built and playable: a locked flat, a shop, a photography studio, a flat above
a street, a carpentry workshop where a man confessed to a killing the room says never
happened that way, and a washing room at a cemetery mosque where the funeral was held twice
in one day and the grave was already full. Each one has its own room, its own witnesses, its
own deduction and its own ending. Cases seven and eight are planned and not built yet.

## Tree

```
    .gitignore
    README.md
    src/App.tsx
    src/audio/index.ts
    src/cases/README.md
    src/cases/index.ts
    src/cases/inkCheck.ts
    src/cases/types.ts
    src/cases/whispers.ts
    src/cases/case-01/brief.tsx
    src/cases/case-01/data.ts
    src/cases/case-01/ending.tsx
    src/cases/case-01/index.ts
    src/cases/case-01/journal.ts
    src/cases/case-01/room.ts
    src/cases/case-02/  (the same six files)
    src/cases/case-03/  (the same six files)
    src/cases/case-04/  (the same six files)
    src/cases/case-05/  (the same six files)
    src/cases/case-06/  (the same six files)
    src/engine/engine.ts
    src/engine/gl.ts
    src/engine/math.ts
    src/engine/room.ts
    src/engine/textures.ts
    src/main.tsx
    src/save/index.ts
    src/style.css
    src/ui/JournalConclusion.tsx
    src/ui/JournalEvidence.tsx
    src/ui/JournalQuestions.tsx
    src/ui/JournalSuspects.tsx
    src/ui/JournalTabs.tsx
    src/ui/JournalTimeline.tsx
    src/ui/JournalWitnesses.tsx
    src/ui/RoomSheet.tsx
    src/ui/RoomStage.tsx
    src/ui/RoomStick.tsx
    src/ui/RoomTopline.tsx
    src/ui/RoomView.tsx
    src/ui/TitleContinue.tsx
    src/ui/TitleFooter.tsx
    src/ui/TitleIntro.tsx
    src/ui/TitleMasthead.tsx
    src/ui/TitleProgress.tsx
    src/ui/case.tsx
    src/ui/kit.tsx
    src/ui/router.tsx
    src/ui/screens.tsx
    src/ui/state.tsx
    src/ui/useJournal.ts
    src/ui/useKeyboardWalk.ts
    src/ui/useRoomEngine.ts
    src/ui/useRoomSheet.ts
    src/ui/useRoomSync.ts
    src/ui/useScrollMemory.ts
    src/ui/useStageHeight.ts
    src/ui/useTitle.ts
    src/vendor/react-dom-client.ts
    src/vendor/react-dom.production.min.js
    src/vendor/react.production.min.js
    src/vendor/react.ts
```

## What each folder is for

- `src/main.tsx` mounts the game on the page, `src/App.tsx` is the route table: which
  address shows which screen. `src/style.css` is the whole stylesheet. Every screen is drawn
  by it, and it holds no logic.
- `src/engine/` draws a room and nothing else. `math.ts` is vectors and matrices,
  `gl.ts` is the WebGL plumbing (geometry, shaders, buffers), `textures.ts` paints the
  surfaces, `room.ts` holds the types, and `engine.ts` is the render loop, the camera,
  walking, tapping and the mirror.
- `src/cases/` holds every case, and `src/cases/README.md` says what a case is made of,
  file by file, and how to add one. `types.ts` says what a case has to provide,
  `index.ts` is the registry and the order the cases open in, `whispers.ts` decides which of
  a case's whisper lines is due, and each case is a folder of its own.
- `src/cases/case-01/` is the first case, and the other five have the same shape:
  `room.ts` builds its room, `data.ts` holds its hotspots, witnesses, people, evidence
  and the red lines, `journal.ts` holds its timeline, questions, suspects and the notes
  the journal unlocks, `brief.tsx` is what she is told before she walks in, `ending.tsx`
  is what she is told once the case is closed, and `index.ts` ties the case together.
- `src/ui/` is the interface: `state.tsx` is the game state and the save, `screens.tsx`
  is the screens (title, briefing, room, people, talk, journal, accusation, ending,
  settings), `case.tsx` reads which case the address names, `router.tsx` is the address
  bar, and `kit.tsx` is the small shared pieces. The three biggest screens are put
  together from files of their own: the front page from `TitleMasthead.tsx`,
  `TitleIntro.tsx`, `TitleContinue.tsx`, `TitleProgress.tsx` and `TitleFooter.tsx`; the
  journal from `JournalTabs.tsx`, one file per page (`JournalEvidence.tsx`,
  `JournalWitnesses.tsx`, `JournalSuspects.tsx`, `JournalTimeline.tsx`,
  `JournalQuestions.tsx`) and `JournalConclusion.tsx`; and the room from `RoomView.tsx`
  itself, `RoomStage.tsx` (the stage, and what it says when the browser cannot draw),
  `RoomStick.tsx` (the stick she walks with), `RoomTopline.tsx` (the line over the room)
  and `RoomSheet.tsx` (the sheet a tap brings up). What the front page and the journal
  read from the save is in `useTitle.ts` and `useJournal.ts`, and the room's own parts
  are in `useRoomEngine.ts` (builds the room and disposes it), `useRoomSheet.ts` (what the
  room is showing), `useRoomSync.ts` (tells the room what changed), `useStageHeight.ts`,
  `useScrollMemory.ts` and `useKeyboardWalk.ts`.
- `src/audio/` is all of the sound. It is generated in the page: no sound files and no
  network.
- `src/save/` is the save file. One JSON object, kept in local storage when the page is
  allowed it, then in session storage, and when the host refuses both it is kept in the
  tab itself (`window.name`), which survives a reload of that tab. A page that allows
  none of those still plays, it just does not remember.

## Adding a case

`src/cases/README.md` is the full version of this; these are the steps.

1. Make a folder `src/cases/case-07/` with `room.ts`, `data.ts`, `journal.ts`,
   `brief.tsx`, `ending.tsx` and `index.ts`, the same shape as `case-01`.
2. Add two lines to `src/cases/index.ts`: an import, and the case in `BUILT`.
3. Set `open: true` for that case in `CASES`, and put its number in `CHAIN` where it
   should open in the order.

The engine is not touched. It takes a `Room` and draws it, whatever the room is.

## The rule the engine holds to

No case fact lives in `src/engine/`. The engine knows a `Room`: its parts, its props that
can move once the story reaches a step, its hotspots, the walls and pieces a tap cannot
reach through (`blockers`), the surfaces a case can write on (`decals`), the boxes that are
solid (`solids`, for the ink check), the mirror, the contact shadows, the lamp and its fill
light, the optional safelight and spill, and the floor she may walk on with where she stands
(`walk`, `spawn`). It does not know who is in the
room, what the room means, or what any case is about. Everything that names a place, a
person or a piece of evidence lives under `src/cases/`.

## Language

The game speaks Arabic to the player, and that Arabic has two jobs that live in two
different places.

**Case text** is everything that names a place, a person, an object or an event inside a
case: what a thing is called when she taps it, what it says, what a witness answers, what
the journal writes down, what the brief and the ending say. All of it lives in that case's
folder under `src/cases/`, and nowhere else.

**Interface chrome** is the words that would be the same in any case: screen titles, buttons,
"go back", the settings labels, the two refusals the room gives when a tap goes nowhere, and
the two things that are true of her in every case, her name and the city she works in. That
lives in `src/ui/`, with the two refusals in `src/engine/engine.ts`. Chrome may say room,
place, case. It may not name a case's place, person or object.

In practice:

- A spot's Arabic is in its case's `data.ts`: the label on its note, the lines it says, the
  red line it crosses. What the journal adds when she finds it is in that case's `journal.ts`.
- When a screen has to name the room, it reads the case rather than writing the word:
  `placeName` for the place, `roomWord` for the room, `returnLabel` for the way back. That is
  why the mirror's way back says the studio in the studio and the flat in the flat, from one
  line of shell code.
- Adding a case never means adding a word to the shell. If a new case needs a word the shell
  does not have, the word belongs in the case.

Code, file names, folder names, comments, commit messages and this README are English, and so
are the type names and everything the engine calls things.

## Vendored runtime

`src/vendor/` holds the production builds of React 18.3.1 and ReactDOM 18.3.1, plus two
thin modules that re-export them. They are committed on purpose: the build must not need
a host module, and the page must not make a network request at play time. `node_modules`
is ignored. `react-dom.production.min.js` has its one internal require pointed at the
vendored React, so the two always load together.

## Building

The source is TypeScript and JSX with one entry, one stylesheet, and React vendored, so any
bundler that compiles TypeScript and JSX and can import a stylesheet will build it. With
esbuild, one command:

```
npx esbuild src/main.tsx --bundle --minify --outfile=app.js
```

That writes `app.js` (about 700 KB, both React files inside it) and `app.css` (about 18 KB)
next to it. Then one page that loads them:

```html
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="stylesheet" href="app.css">
</head>
<body><div id="root"></div><script src="app.js"></script></body>
</html>
```

The page carries no `lang` or `dir`: every screen sets its own, so the host page cannot get
the Arabic direction wrong. At play time the page requests its own script and its own
stylesheet and nothing else: no CDN, no font, no network.

Two things are worth knowing before changing that recipe. The tree has no `package.json` and
no `tsconfig.json`, so a build strips the types rather than checking them; `src/vendor` is
committed on purpose and must not be replaced by a package. And the same two files are what a
hosted builder produces, so a build made this way is the same page.
