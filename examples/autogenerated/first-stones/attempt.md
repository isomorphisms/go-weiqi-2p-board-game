# First stones on a 5×5 board

Status — PASS on the build host

## Purpose and intended behavior

The lessons ask which stones join, which empty points are shared and which
stones disappear after a move. The practice game ends at the first capture.
A hint or a child's mark never changes the underlying board.

## Type-system sketch

### Values and domains

A board holds 25 row-major intersections, each empty or occupied by Black or
White. Adjacent points share a line segment. A group is a nonempty connected
component of one color, with a set of distinct empty neighbors.

### Types and signatures

- `group_at : Board → Point → Group` returns both stones and liberties.
  An empty point gives two empty collections.
- `play : Board → Point → Color → Maybe Move` returns a fresh board and the
  captured points on success.
- The UI transmits a board as 25 characters from `B.W`, a color as `B` or
  `W` and an index as a whole number from 0 through 24.

### Actions and effects

Group search, capture and the legality check are pure. Startup installs the
two callbacks on `globalThis.Stones`. The UI owns alternating turns, lessons
and presentation.

### Laws, invariants, and errors

Row endings do not wrap. Diagonal neighbors never count. Each liberty or
captured stone occurs once even if it touches the group twice. An occupied
or off-board move fails. Resolve all neighboring enemy captures before
rejecting a friendly group with no liberties. The previous board remains
unchanged. A first-capture game finishes before a ko recapture can arise.

### Runtime and backend boundary

The Idriç JavaScript backend lowers the rules into an ordinary script. Its
foreign interface converts validated UI arguments and results. The APK and
offline page can run the same generated artifact.

## Idriç attempt

Source — `FirstStones.idric`, built with `dilapidated-shed/Idric` on
`Idriç` at `2bce7677f513d711875e978bd6f5ad28b9e54d58`.

## Build and checks

Invoke `rebuild.grease` through Grease with the absolute path of the built
Idriç checkout as its only argument. It finds its own source, compiles with
`--cg javascript`, wraps the generated code to keep compiler symbols local,
includes the upstream license and tests before replacing `rules.js`.
The host needs the prebuilt prelude and base libraries and Node.
The tested Grease runtime identified itself as Oils 0.37.0 at commit
`5651cf97a1b5042f24f14112a7ade9a1518eb0bc`. The local tracing environment
required `ASAN_OPTIONS=detect_leaks=0` for that runtime.

Two builds produced identical bytes. The SHA-256 digest of `rules.js`
was `e2981bb5a26c1510a46d81888397f9c4f9dd76f9267ae16b171c7c07ba6b4f08`.

## Result and evidence boundary

Node v24.24.0 ran 625 group checks and 2,087 move checks in
`rules.test.cjs`. The tests cover every location, every arrangement of
blockers around a single stone that still has liberties, both colors,
diagonals, repeated liberties, suicide, capturing before checking suicide,
multiple captures, chains, reflected and rotated positions and invalid input.
Chromium 158.0.8127.0 loaded the ordinary script and returned identical
results on all 2,712 calls. This verifies host execution. The test does
not exercise Android WebView or a physical phone.

## Fallback and Idriç language work

No fallback or blocking language gap. The host harness calls the generated
JavaScript interface directly so it tests the same number and array
conversions as the board. The foreign boundary needs JavaScript BigInt and
the pinned runtime's list conversion. Re-run the group and move checks
whenever that interface changes.
