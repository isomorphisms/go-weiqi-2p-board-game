# First Stones teaching sequence

Status — PASS for course generation and host checks

## Purpose and intended behavior

A child sees one short spoken request at a time. Teach the physical tap, where a
stone may go, neighboring points, breathing room, and only then capture.
Show the same space from both players' perspectives. Supply a repeatable,
human-readable lesson table to the offline board.

## Type-system sketch

A course is a list of chapters, each with four small exercises. A location is
a crossing on the 5 by 5 board. An exercise carries a goal, optional focus,
starting black and white points, whether to show a first star, spoken prompt
and the thing to notice after success. A free choice has more than one right
answer. The type of the goal distinguishes finding points from playing stones.

    instructions : Chapter → List Text
    lesson_table : List Chapter → Text
    main : IO ()

Table generation is pure. The sole effect is writing the table to standard output.
Columns are tab-separated and text contains no tabs or newlines. Points are encoded
as row-major integers from 0 to 24. Before replacing or packaging the table,
`validate.cjs` checks these integers and rejects duplicate points before
constructing a board. It checks the focus and starting groups and asks the same
`lessons.js` code as the board to find legal solutions with the compiled rules.
Both moves leading to White’s pass must let Black capture the pair. The replay
diagram must match one of those two positions.

## Idriç attempt

Compile Course.idric with the Idriç Node backend on the build host. The game
reads the table as local material and uses the rules kernel from first-stones.
The browser layer is responsible for layout, SVG, touch, animation, speech
events, accessibility, progress and reading the diagram. Those are specific
WebView interfaces. The kernel has separate execution evidence.

## Result, language work and evidence boundary

The first build used a mismatched exercise constructor on one line. Renaming
the declaration and all its uses to ExerciseStep resolved that source error.
The local Idriç checkout at 2bce7677f513d711875e978bd6f5ad28b9e54d58 built
the lesson generator with `--cg node -o course Course.idric`. Running the
result with Node yielded 24 rows of eight fields, six chapters of four.
The exact invocation is in rebuild.grease.

The compact table is generated at build time. There was no fallback for
course generation or the rules. A native binding for the WebView DOM,
speech queue and touch event stream would allow more of the presentation
layer to use Idriç directly. A useful acceptance case would take a tap in
a square and one at the nearest crossing, issue different spoken replies,
and leave the first board unchanged. The Playwright programs exercise
the browser side. Both legal continuations of the shared-liberty puzzle
were played. The Android voice and hardware are separate test boundaries.
