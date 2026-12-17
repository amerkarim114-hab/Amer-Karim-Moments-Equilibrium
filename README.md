<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Moments and Equilibrium

The Thanawiya statics chapter as a working page: the moment of a force, the net moment on a beam, the
lever balance, the reactions of a simply supported beam, and the centre of mass of a set of point
masses. Every number on the page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Moments-Equilibrium/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Moments-Equilibrium

## The rules it applies

```
moment = F d sin θ          (θ measured between the force and the line from the pivot)
net moment = Σ F x          (force down positive, position to the right positive, clockwise positive)
lever:      F1 d1 = F2 d2
beam:       B = Σ F x / L,  A = Σ F − B
centre of mass: x = Σ m x / Σ m,  y = Σ m y / Σ m
```

## Worked examples the tests assert

- **10 N at 2 m perpendicular:** moment **20 N·m**, arm 2 m. At 30° it is **10 N·m**; along the arm it
  is **0**.
- **10 N down at +2 m and 10 N down at −2 m:** net moment **0**, balanced, net force 20 N.
- **An upward force on the left** also turns the beam clockwise, which is why its moment is positive
  under this sign convention.
- **Lever:** 10 N at 2 m balances **5 N at 4 m**; the solver fills whichever box is empty.
- **A 4 m beam with 10 N at 1 m:** the far support takes **2.5 N** and the near support **7.5 N**.
- **A 10 m beam with 4 N at 2 m and 6 N at 8 m:** A = **4.4 N**, B = **5.6 N**, and the moments about B
  check out.
- **Centre of mass:** two equal masses at 0 and 2 m sit at **1 m**; masses 3 and 1 at 0 and 4 m sit at
  **1 m**; three equal masses at the corners of a right triangle sit at **(1, 1)**.

## What the tests also check

- Parsing loads and masses from text, including a typographic minus, semicolons and commas.
- Refusals: a negative distance, a non-number, a negative force or mass, a zero divisor in the lever,
  two empty lever boxes or none, a load off the beam, a beam of zero length, and a total mass of zero.
- 200 seeded cases where the lever and the beam agree with each other and the reactions always carry
  the total load.

This repo needed no bug fix in the library: the suite passed against the shipped code once one of my
own moment equations was corrected (I had measured the loads from the wrong support; the solver was
right).

## Tests

```bash
npm test          # node --test, 11 groups
```

## Layout

```
index.html   the page: four panels, one per topic
lib.js       the library (browser global MomLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Two dimensions, point loads, no distributed loads and no beam self-weight.
- The sign convention is stated in the page: force down positive, position right positive, clockwise
  positive.
- Centre of mass is for point masses, not for shapes.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
