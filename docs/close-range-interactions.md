# Close-range interactions

Notes for anything the player is meant to feel is in her hands: a visible hand, an object she
lifts, a thing she turns over.

## The camera does not move to what she examines

Opening something in a room shows its sheet, but the eye stays where the player is standing. A
hotspot's `eye` and `look` points are not the camera while its sheet is open: they describe the
angle a thing is meant to be seen from, not a position the view is moved to.

Two consequences:

- Anything held in view cannot be placed in the room like furniture. It has to be positioned
  from the camera each frame, or it will be in the wrong place the moment she turns or steps.
- A held thing is only ever correct for the distance she happens to be standing at. If it should
  read at a fixed distance, it has to be scaled with distance, not built at one size.

## Adding a shape to a room

The room's drawer, desk and fittings are drawn; a box added to the same list was not drawn in a
test frame. Treat the render path as the first thing to establish before building a held object:
put a plain shape where it must appear and photograph it before adding detail to it.

## Checking it

A flag that hides or changes something must be proved in the same run that uses it: change
something already visible (a colour on an existing prop) and photograph that, before concluding
anything from a frame where the new thing is missing.
