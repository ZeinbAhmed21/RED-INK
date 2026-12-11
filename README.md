# RED INK

A first-person investigation game that runs in the browser. It is played on a phone,
works offline, and is meant to be wrapped as an Android app later. The player stands in
a room, turns it with a thumb, walks with one thumb, and reads what the room says.

Four cases are built and playable: a locked flat, a shop, a photography studio, and a
flat above a street. Each one has its own room, its own witnesses, its own deduction and
its own ending. Cases five to eight are planned and not built yet.

## Tree

```
    README.md
    src/App.tsx
    src/audio/index.ts
    src/cases/index.ts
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
    src/engine/engine.ts
    src/engine/gl.ts
    src/engine/math.ts
    src/engine/room.ts
    src/engine/textures.ts
    src/main.tsx
    src/save/index.ts
    src/style.css
    src/ui/RoomView.tsx
    src/ui/case.tsx
    src/ui/kit.tsx
    src/ui/router.tsx
    src/ui/screens.tsx
    src/ui/state.tsx
    src/vendor/react-dom-client.ts
    src/vendor/react-dom.production.min.js
    src/vendor/react.production.min.js
    src/vendor/react.ts
```

## What each folder is for

- `src/engine/` draws a room and nothing else. `math.ts` is vectors and matrices,
  `gl.ts` is the WebGL plumbing (geometry, shaders, buffers), `textures.ts` paints the
  surfaces, `room.ts` holds the types, and `engine.ts` is the render loop, the camera,
  walking, tapping and the mirror.
- `src/cases/` holds every case. `types.ts` says what a case has to provide,
  `index.ts` is the registry and the order the cases open in, `whispers.ts` decides which of
  a case's whisper lines is due, and each case is a folder of its own.
- `src/cases/case-01/` is the first case, and the other three have the same shape:
  `room.ts` builds its room, `data.ts` holds its hotspots, witnesses, people, evidence
  and the red lines, `journal.ts` holds its timeline, questions, suspects and the notes
  the journal unlocks, `brief.tsx` is what she is told before she walks in, `ending.tsx`
  is what she is told once the case is closed, and `index.ts` ties the case together.
- `src/ui/` is the interface: `state.tsx` is the game state and the save, `screens.tsx`
  is the screens (title, briefing, room, people, talk, journal, accusation, ending,
  settings), `RoomView.tsx` puts the 3D room on the screen and handles touch, `case.tsx`
  reads which case the address names, `router.tsx` is the address bar, and `kit.tsx` is
  the small shared pieces.
- `src/audio/` is all of the sound. It is generated in the page: no sound files and no
  network.
- `src/save/` is the save file. One JSON object, kept in local storage when the page is
  allowed it, then in session storage, and when the host refuses both it is kept in the
  tab itself (`window.name`), which survives a reload of that tab. A page that allows
  none of those still plays, it just does not remember.

## Adding a case

1. Make a folder `src/cases/case-05/` with `room.ts`, `data.ts`, `journal.ts`,
   `brief.tsx`, `ending.tsx` and `index.ts`, the same shape as `case-01`.
2. Add two lines to `src/cases/index.ts`: an import, and the case in `BUILT`.
3. Set `open: true` for that case in `CASES`, and put its number in `CHAIN` where it
   should open in the order.

The engine is not touched. It takes a `Room` and draws it, whatever the room is.

## The rule the engine holds to

No case fact lives in `src/engine/`. The engine knows a `Room`: a list of parts, a list
of props that can move once the story reaches a step, a list of hotspots, the surfaces a
case can write on, a mirror, contact shadows and a lamp. It does not know who is in the
room, what the room means, or what any case is about. Everything that names a place, a
person or a piece of evidence lives under `src/cases/`.

## Language

The game is Arabic for the player. Player-facing text lives only in the case folders.
Code, file names, folder names, comments, commit messages and this README are English.

## Vendored runtime

`src/vendor/` holds the production builds of React 18.3.1 and ReactDOM 18.3.1, plus two
thin modules that re-export them. They are committed on purpose: the build must not need
a host module, and the page must not make a network request at play time. `node_modules`
is ignored. `react-dom.production.min.js` has its one internal require pointed at the
vendored React, so the two always load together.

## Building

The project is built by the hosted File builder, which bundles the source into one page.
No local build toolchain is committed yet. At play time the page requests exactly two
things, its own script and its own stylesheet: no CDN, no font, no network.
