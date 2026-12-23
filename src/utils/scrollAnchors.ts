export interface ScrollAnchor {
  y: number;
  value: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Maps a viewport probe Y coordinate monotonically through ordered section anchors.
 */
export function computeAnchoredValue(
  probeY: number,
  anchors: ScrollAnchor[]
): number {
  if (anchors.length === 0) return 0;
  if (probeY <= anchors[0].y) return anchors[0].value;
  const last = anchors[anchors.length - 1];
  if (probeY >= last.y) return last.value;

  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (probeY >= a.y && probeY <= b.y) {
      const span = Math.max(1, b.y - a.y);
      const t = (probeY - a.y) / span;
      return a.value + (b.value - a.value) * t;
    }
  }
  return last.value;
}

/**
 * Inverts anchored depth/altitude back to an exact window.scrollY target
 * so dragging a vertical meter moves the page in lockstep with normal scroll.
 */
export function invertAnchoredScrollY(
  value: number,
  viewportHeight: number,
  anchors: ScrollAnchor[]
): number {
  if (anchors.length === 0) return 0;
  const probeOffset = viewportHeight * 0.42;
  const first = anchors[0];
  const last = anchors[anchors.length - 1];

  if (value <= first.value) {
    return Math.max(0, first.y - probeOffset);
  }
  if (value >= last.value) {
    return Math.max(0, last.y - probeOffset);
  }

  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (value >= a.value && value <= b.value) {
      const spanV = Math.max(0.0001, b.value - a.value);
      const t = (value - a.value) / spanV;
      const targetProbeY = a.y + (b.y - a.y) * t;
      return Math.max(0, targetProbeY - probeOffset);
    }
  }
  return Math.max(0, last.y - probeOffset);
}
