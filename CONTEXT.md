# Fractal Stroke

A small drawing game: the player draws a squiggle in a box between a start and end point, and the game turns that squiggle into a fractal drawing.

## Language

**Stroke**:
The freehand path the player draws in the box, from the start point to the end point.
_Avoid_: Line, squiggle, shape, path

**Generator**:
The stroke, used as the template that gets repeated to build the fractal.
_Avoid_: Pattern, seed, shape

**Segment**:
One straight piece of a generator or of the fractal drawn from it.
_Avoid_: Edge, line

**Depth**:
How many times the generator has been substituted into itself. Depth 0 is the stroke itself.
_Avoid_: Level, iteration, recursion count

**Fractal**:
The drawing produced by repeatedly replacing each segment with a scaled copy of the generator, at a chosen depth.
_Avoid_: Output, result, drawing

**Chord**:
The straight line from the start point to the end point of the stroke. Each replacement copy is fitted to a segment's own chord.
_Avoid_: Diagonal, base

**Box**:
The drawing area where the player draws a stroke and sees the fractal.
_Avoid_: Canvas, board, panel

**Start point**:
The fixed marker on the left edge of the box where every stroke begins.
_Avoid_: Origin, first point

**End point**:
The fixed marker on the right edge of the box where every stroke finishes.
_Avoid_: Target, last point

## Relationships

- A **Stroke** becomes a **Generator** once the player releases the mouse.
- A **Fractal** is built from a **Generator** at a given **Depth**.
- A **Stroke** with its start point equal to its end point has no **Chord** and cannot be used.
