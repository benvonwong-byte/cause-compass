export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

export function commitmentScore(a: string | null, b: string | null): number {
  const levels: Record<string, number> = { one_time: 1, occasional: 2, recurring: 3, core: 4 };
  const la = a ? (levels[a] ?? 2) : 2;
  const lb = b ? (levels[b] ?? 2) : 2;
  return 1 - Math.abs(la - lb) / 3;
}

export function geoScore(
  lat1: number | null, lng1: number | null,
  lat2: number | null, lng2: number | null,
  radius: number | null
): number {
  if (!lat1 || !lng1 || !lat2 || !lng2) return 0.5;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const r = radius ?? 15;
  return Math.max(0, 1 - dist / (r * 2));
}

export function compositeScore(scores: {
  cause: number;
  worldview: number;
  commitment: number;
  geo: number;
}): number {
  return (
    scores.cause * 0.40 +
    scores.worldview * 0.30 +
    scores.commitment * 0.20 +
    scores.geo * 0.10
  );
}
