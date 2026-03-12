import { Vertex } from "./types";

export function segmentLength(a: Vertex, b: Vertex): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Returns the overlap length (in pixels) between room edge A→B and line segment C→D,
 * if they are collinear within the given perpendicular tolerance.
 * Returns 0 if they are not collinear or do not overlap.
 */
export function collinearOverlap(
  A: Vertex,
  B: Vertex,
  C: Vertex,
  D: Vertex,
  tolerance = 10
): number {
  const abLen = segmentLength(A, B);
  const cdLen = segmentLength(C, D);
  if (abLen < 1 || cdLen < 1) return 0;

  // Unit vector along A→B
  const uax = (B.x - A.x) / abLen;
  const uay = (B.y - A.y) / abLen;

  // Unit vector along C→D
  const ucx = (D.x - C.x) / cdLen;
  const ucy = (D.y - C.y) / cdLen;

  // Check parallelism: |dot(uAB, uCD)| must be close to 1
  const parallelism = Math.abs(uax * ucx + uay * ucy);
  if (parallelism < 0.97) return 0;

  // Check perpendicular distance from C to line through A-B
  // Using 2D cross product: |cross(uAB, AC)|
  const acx = C.x - A.x;
  const acy = C.y - A.y;
  const perpDist = Math.abs(uax * acy - uay * acx);
  if (perpDist > tolerance) return 0;

  // Project C and D onto A→B axis
  const tC = acx * uax + acy * uay;
  const tD = (D.x - A.x) * uax + (D.y - A.y) * uay;

  const tMin = Math.min(tC, tD);
  const tMax = Math.max(tC, tD);

  // Room edge spans [0, abLen]; find intersection
  const overlapStart = Math.max(0, tMin);
  const overlapEnd = Math.min(abLen, tMax);

  return Math.max(0, overlapEnd - overlapStart);
}
