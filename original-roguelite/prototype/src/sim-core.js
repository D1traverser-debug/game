export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function normalize2D(x, z) {
  const length = Math.hypot(x, z);
  if (length < 1e-8) return { x: 0, z: 0 };
  return { x: x / length, z: z / length };
}

export function distancePointToSegmentSq(px, pz, ax, az, bx, bz) {
  const abx = bx - ax;
  const abz = bz - az;
  const lengthSq = abx * abx + abz * abz;
  if (lengthSq < 1e-8) {
    const dx = px - ax;
    const dz = pz - az;
    return dx * dx + dz * dz;
  }
  const t = clamp(((px - ax) * abx + (pz - az) * abz) / lengthSq, 0, 1);
  const dx = px - (ax + abx * t);
  const dz = pz - (az + abz * t);
  return dx * dx + dz * dz;
}

export function pointInTriangle(px, pz, a, b, c) {
  const area = Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x));
  if (area < 1e-8) return false;
  const sign = (p1x, p1z, p2x, p2z, p3x, p3z) =>
    (p1x - p3x) * (p2z - p3z) - (p2x - p3x) * (p1z - p3z);
  const d1 = sign(px, pz, a.x, a.z, b.x, b.z);
  const d2 = sign(px, pz, b.x, b.z, c.x, c.z);
  const d3 = sign(px, pz, c.x, c.z, a.x, a.z);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

export class SeededRandom {
  constructor(seed = 0xA57A) {
    this.state = seed >>> 0 || 1;
  }
  next() {
    let t = this.state += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min, max) {
    return min + (max - min) * this.next();
  }
  pick(items) {
    return items[Math.floor(this.next() * items.length)];
  }
}

export function spawnIntervalAt(seconds) {
  return Math.max(0.9, 2.2 - Math.min(1.0, seconds / 90));
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return String(Math.floor(whole / 60)).padStart(2, "0") + ":" + String(whole % 60).padStart(2, "0");
}