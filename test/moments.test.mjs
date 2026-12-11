import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a moment is F d sin(theta)", () => {
  const right = M.moment(10, 2, 90);
  close(right.moment, 20, 1e-12, "perpendicular force");
  close(right.arm, 2, 1e-12, "moment arm");
  close(M.moment(10, 2, 30).moment, 10, 1e-12, "thirty degrees");
  close(M.moment(5, 3, 0).moment, 0, 1e-12, "along the arm gives no moment");
  assert.equal(M.moment(10, -2, 90).ok, false, "negative distance refused");
  assert.equal(M.moment(NaN, 2, 90).ok, false);
});

test("net moment and net force on a beam", () => {
  const both = M.netMoment([{ force: 10, pos: 2 }, { force: 10, pos: -2 }]);
  close(both.moment, 0, 1e-12, "balanced loads at equal distances");
  assert.equal(both.direction, "balanced");
  close(both.netForce, 20, 1e-12, "net force");

  const right = M.netMoment([{ force: 10, pos: 3 }]);
  close(right.moment, 30, 1e-12, "moment");
  assert.equal(right.direction, "clockwise");

  const up = M.netMoment([{ force: -10, pos: -3 }]);
  assert.equal(up.direction, "clockwise", "an upward force on the left also turns it clockwise");
  close(up.moment, 30, 1e-12, "moment");
});

test("the lever balance: F1 d1 = F2 d2", () => {
  const f2 = M.lever(10, 2, null, 4);
  assert.equal(f2.unknown, "F2");
  close(f2.value, 5, 1e-12, "half the force at twice the distance");

  const d1 = M.lever(10, null, 5, 4);
  assert.equal(d1.unknown, "d1");
  close(d1.value, 2, 1e-12, "distance for balance");

  const f1 = M.lever(null, 2, 5, 4);
  assert.equal(f1.unknown, "F1");
  close(f1.value, 10, 1e-12, "force on the other side");

  const d2 = M.lever(10, 2, 5, null);
  assert.equal(d2.unknown, "d2");
  close(d2.value, 4, 1e-12, "distance on the other side");
});

test("the lever refuses ambiguous or impossible input", () => {
  assert.equal(M.lever(10, 2, 5, 4).ok, false, "nothing left to find");
  assert.equal(M.lever(null, 2, null, 4).ok, false, "two gaps");
  assert.equal(M.lever(-10, 2, 5, 4).ok, false, "negative force");
  assert.equal(M.lever(null, 0, 5, 4).ok, false, "zero divisor");
  assert.equal(M.lever("x", 2, 5, 4).ok, false, "not a number");
});

test("beam reactions: a point load on a simply supported beam", () => {
  const r = M.reactions(4, [{ force: 10, pos: 1 }]);
  close(r.B, 2.5, 1e-12, "far support takes a quarter");
  close(r.A, 7.5, 1e-12, "near support takes the rest");
  close(r.A + r.B, 10, 1e-12, "the two reactions carry the load");
});

test("beam reactions: a central load splits evenly, and two loads add up", () => {
  const centre = M.reactions(6, [{ force: 12, pos: 3 }]);
  close(centre.A, 6, 1e-12, "A");
  close(centre.B, 6, 1e-12, "B");
  const two = M.reactions(10, [{ force: 4, pos: 2 }, { force: 6, pos: 8 }]);
  close(two.A + two.B, 10, 1e-12, "total");
  close(two.A * 10, 4 * (10 - 2) + 6 * (10 - 8), 1e-9, "moments about B give A");
  close(two.A, 4.4, 1e-9, "A");
  close(two.B, 5.6, 1e-9, "B");
});

test("beam reactions refuse a load off the beam", () => {
  assert.equal(M.reactions(4, [{ force: 10, pos: 5 }]).ok, false);
  assert.equal(M.reactions(0, [{ force: 10, pos: 1 }]).ok, false);
});

test("centre of mass of point masses", () => {
  const two = M.centreOfMass([{ m: 1, x: 0, y: 0 }, { m: 1, x: 2, y: 0 }]);
  close(two.x, 1, 1e-12, "midpoint x");
  close(two.y, 0, 1e-12, "midpoint y");
  close(two.mass, 2, 1e-12, "total mass");

  const heavy = M.centreOfMass([{ m: 3, x: 0, y: 0 }, { m: 1, x: 4, y: 0 }]);
  close(heavy.x, 1, 1e-12, "weighted toward the heavy mass");

  const triangle = M.centreOfMass([{ m: 1, x: 0, y: 0 }, { m: 1, x: 3, y: 0 }, { m: 1, x: 0, y: 3 }]);
  close(triangle.x, 1, 1e-12, "x");
  close(triangle.y, 1, 1e-12, "y");
});

test("centre of mass refusals", () => {
  assert.equal(M.centreOfMass([]).ok, false, "no masses");
  assert.equal(M.centreOfMass([{ m: -1, x: 0, y: 0 }]).ok, false, "negative mass");
  assert.equal(M.centreOfMass([{ m: 0, x: 0, y: 0 }]).ok, false, "zero total mass");
  assert.equal(M.centreOfMass([{ m: 1, x: NaN, y: 0 }]).ok, false);
});

test("parsing loads and masses", () => {
  const loads = M.parseLoads("10 2\n-5 -1\n");
  assert.equal(loads.ok, true);
  assert.deepEqual(loads.loads, [{ force: 10, pos: 2 }, { force: -5, pos: -1 }]);
  assert.equal(M.parseLoads("10").ok, false, "one number per line is refused");
  assert.equal(M.parseLoads("10 x").ok, false);
  assert.equal(M.parseLoads("").ok, false, "empty is refused");

  const masses = M.parseMasses("1 0 0; 2 3 0");
  assert.equal(masses.ok, true);
  assert.deepEqual(masses.points, [{ m: 1, x: 0, y: 0 }, { m: 2, x: 3, y: 0 }]);
  assert.equal(M.parseMasses("1 0").ok, false, "two numbers per line is refused");
  assert.equal(M.parseMasses("").ok, false);
});

test("the lever and the beam agree with each other", () => {
  let seed = 31337;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const F = 1 + rnd() * 100, d = 0.1 + rnd() * 5;
    const other = 1 + rnd() * 100;
    const solved = M.lever(F, d, null, 1);
    close(solved.value, F * d, 1e-9, "lever solves F2 at d2 = 1");
    const beam = M.reactions(d * 2, [{ force: F, pos: d }]);
    close(beam.A + beam.B, F, 1e-9, "beam reactions carry the load");
    close(beam.A * d * 2, F * (d * 2 - d), 1e-6, "moments about the far support");
    void other;
  }
});
