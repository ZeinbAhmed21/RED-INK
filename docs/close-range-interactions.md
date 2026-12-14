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

A shape added to the room's own prop list is drawn like any other. How that was checked: a plain
box was built with the same calls as the desk drawer and added to the prop list, the page was
opened with a flag that only shows it, and the box appeared in the frame at the spot it was put -
in front of the door, at chest height, at 420 pixels wide. An earlier version of this note said
the opposite; that was a wrong reading of a photograph, not a property of the engine.

Still worth doing once per new kind of object: put a plain shape where it must appear and look at
it before adding detail, so a placement mistake is found while the shape is still obvious.

## The light does not reach what she holds

The flat is lit from the window and the lamp on the desk. Both pools sit low and to one side:
the light lands on the floor, the desk top and the wall behind it. A thing held out in front of
her at chest height, about a metre from the eye, is outside both. It is lit by the ambient term
alone, which in this room is dark, so it renders as a silhouette against a room that is lit.

How that was checked: a hand was built from the same primitives as the furniture (forearm, wrist,
back of the hand, four fingers, a thumb), walked to the drawer with the harness so the eye stood
where hers stands, pitched down the way she would look, and placed where a reaching hand would be
at that distance. In the frame the hand was a flat dark mass with no edge readable against the
room, while the desk beside it was lit. Moving it closer to the lamp made it legible and took it
out of the picture. The shape was not the problem; the light was.

Two ways out, and they are an art decision, not an engine one:

- give the held thing its own small light that travels with it, and accept that it is lit by
  something the room does not have;
- place held things where the room's own light already falls, and design the moment around that.

A reach mark does not have this problem, because it is drawn rather than lit: it adds its own
colour and is not waiting for a light to find it.

## Checking it

A flag that hides or changes something must be proved in the same run that uses it: change
something already visible (a colour on an existing prop) and photograph that, before concluding
anything from a frame where the new thing is missing.
