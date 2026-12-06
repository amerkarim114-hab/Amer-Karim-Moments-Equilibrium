(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.MomLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function bad(m) { return { ok: false, reason: m }; }
  function clean(x) { return Math.abs(x) < 1e-12 ? 0 : x; }
  // moment of a force: F d sin(theta), theta = angle between the force and the line from the pivot
  function moment(F, d, angleDeg) {
    if (![F, d, angleDeg].every(fin)) return bad('Every value must be a number.');
    if (d < 0) return bad('The distance from the pivot cannot be negative.');
    var s = Math.sin(angleDeg * Math.PI / 180);
    return { ok: true, moment: clean(F * d * s), arm: clean(d * s) };
  }
  // lines "force position" along a beam; sign of force: +down, -up. Position measured from the pivot, + to the right.
  // moment about pivot, clockwise positive: downward force on the right (+,+) gives clockwise; upward force on the right (-,+) anticlockwise.
  function parseLoads(str) {
    var lines = String(str).replace(/−/g, '-').split(/\n|;/).map(function (l) { return l.trim(); }).filter(Boolean), out = [];
    for (var i = 0; i < lines.length; i++) {
      var p = lines[i].split(/[\s,]+/).filter(Boolean);
      if (p.length !== 2) return { ok: false, reason: 'Line ' + (i + 1) + ' needs two numbers: force and position.' };
      var f = Number(p[0]), x = Number(p[1]);
      if (!fin(f) || !fin(x)) return { ok: false, reason: 'Line ' + (i + 1) + ' has something that is not a number.' };
      out.push({ force: f, pos: x });
    }
    if (!out.length) return { ok: false, reason: 'Enter at least one load.' };
    return { ok: true, loads: out };
  }
  function netMoment(loads) {
    var m = 0, f = 0;
    loads.forEach(function (l) { m += l.force * l.pos; f += l.force; });
    return { moment: clean(m), netForce: clean(f), direction: clean(m) > 0 ? 'clockwise' : (clean(m) < 0 ? 'anticlockwise' : 'balanced') };
  }
  // F1 d1 = F2 d2 : give three, get the fourth
  function lever(F1, d1, F2, d2) {
    var given = [F1, d1, F2, d2], missing = [];
    for (var i = 0; i < 4; i++) { if (given[i] === null || given[i] === undefined || Number.isNaN(given[i])) missing.push(i); else if (!fin(given[i])) return bad('Every value must be a number.'); }
    if (missing.length !== 1) return bad('Fill three boxes and leave one empty.');
    if (given.some(function (v) { return fin(v) && v < 0; })) return bad('Forces and distances must be 0 or more here.');
    var m = missing[0], v;
    if (m === 0) { if (d1 === 0) return bad('d1 cannot be 0 when finding F1.'); v = F2 * d2 / d1; }
    if (m === 1) { if (F1 === 0) return bad('F1 cannot be 0 when finding d1.'); v = F2 * d2 / F1; }
    if (m === 2) { if (d2 === 0) return bad('d2 cannot be 0 when finding F2.'); v = F1 * d1 / d2; }
    if (m === 3) { if (F2 === 0) return bad('F2 cannot be 0 when finding d2.'); v = F1 * d1 / F2; }
    return { ok: true, unknown: ['F1', 'd1', 'F2', 'd2'][m], value: v };
  }
  // simply supported beam of length L, reactions at x=0 (A) and x=L (B) from point loads (down positive)
  function reactions(L, loads) {
    if (!fin(L) || L <= 0) return bad('The beam length must be above 0.');
    for (var i = 0; i < loads.length; i++) if (loads[i].pos < 0 || loads[i].pos > L) return bad('Load ' + (i + 1) + ' is off the beam: positions must be between 0 and ' + L + '.');
    var total = 0, mA = 0;
    loads.forEach(function (l) { total += l.force; mA += l.force * l.pos; });
    var B = mA / L, A = total - B;
    return { ok: true, A: clean(A), B: clean(B), total: clean(total) };
  }
  function centreOfMass(points) {
    if (!points.length) return bad('Enter at least one mass.');
    var M = 0, sx = 0, sy = 0;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (![p.m, p.x, p.y].every(fin)) return bad('Every value must be a number.');
      if (p.m < 0) return bad('A mass cannot be negative.');
      M += p.m; sx += p.m * p.x; sy += p.m * p.y;
    }
    if (M === 0) return bad('The total mass is zero.');
    return { ok: true, mass: M, x: clean(sx / M), y: clean(sy / M) };
  }
  function parseMasses(str) {
    var lines = String(str).replace(/−/g, '-').split(/\n|;/).map(function (l) { return l.trim(); }).filter(Boolean), out = [];
    for (var i = 0; i < lines.length; i++) {
      var p = lines[i].split(/[\s,]+/).filter(Boolean);
      if (p.length !== 3) return { ok: false, reason: 'Line ' + (i + 1) + ' needs three numbers: mass, x, y.' };
      var m = Number(p[0]), x = Number(p[1]), y = Number(p[2]);
      if (!fin(m) || !fin(x) || !fin(y)) return { ok: false, reason: 'Line ' + (i + 1) + ' has something that is not a number.' };
      out.push({ m: m, x: x, y: y });
    }
    if (!out.length) return { ok: false, reason: 'Enter at least one mass.' };
    return { ok: true, points: out };
  }
  return { moment: moment, parseLoads: parseLoads, netMoment: netMoment, lever: lever, reactions: reactions, centreOfMass: centreOfMass, parseMasses: parseMasses };
});
