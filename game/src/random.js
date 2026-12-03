// Seeded random numbers (mulberry32): the same seed always gives the same
// stream, so the grass, trees and decorations never change between runs and
// the screenshot states are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` decoration points: `kind` is 'tuft' (grass detail on the
// verges) or 'tree' (outside the circuit or on the infield island).
export function scatterDecor(rng, count) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    const angle = rng() * Math.PI * 2;
    const pick = rng();
    let rx;
    let ry;
    let kind;
    if (pick < 0.45) {
      // Outside the outer edge.
      rx = 575 + rng() * 55;
      ry = 305 + rng() * 55;
      kind = 'tree';
    } else if (pick < 0.7) {
      // On the infield island.
      rx = rng() * 380;
      ry = rng() * 150;
      kind = rng() < 0.5 ? 'bush' : 'tuft';
    } else {
      // Grass verge just outside the asphalt.
      rx = 560 + rng() * 18;
      ry = 290 + rng() * 18;
      kind = 'tuft';
    }
    const x = 640 + Math.cos(angle) * rx;
    const y = 360 + Math.sin(angle) * ry;
    if (x < 20 || x > 1260 || y < 20 || y > 700) continue;
    points.push({ x, y, kind, size: 5 + rng() * 9, shade: rng() });
  }
  return points;
}
