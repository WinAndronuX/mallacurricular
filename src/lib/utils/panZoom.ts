export interface PanZoomState {
  panX: number;
  panY: number;
  zoom: number;
}

export const ZOOM_MIN = 0.4;
export const ZOOM_MAX = 2.5;

export function clampZoom(value: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));
}

/**
 * Computes the pan offset that keeps the world point under (anchorX, anchorY)
 * fixed on screen while the zoom level changes to `nextZoom` — the standard
 * "zoom toward cursor/pinch-center" behavior used by map interfaces.
 */
export function zoomTowardPoint(state: PanZoomState, anchorX: number, anchorY: number, nextZoom: number): PanZoomState {
  const clamped = clampZoom(nextZoom);
  if (clamped === state.zoom) return state;
  const worldX = (anchorX - state.panX) / state.zoom;
  const worldY = (anchorY - state.panY) / state.zoom;
  return {
    zoom: clamped,
    panX: anchorX - worldX * clamped,
    panY: anchorY - worldY * clamped,
  };
}

/** Slack (in px) allowed beyond the content edge before panning is clamped. */
const PAN_MARGIN = 120;

function clampPanAxis(pan: number, contentSize: number, viewportSize: number): number {
  if (contentSize <= viewportSize) {
    // Content fits within the viewport on this axis: keep it centered, don't let it drift.
    return (viewportSize - contentSize) / 2;
  }
  const minPan = viewportSize - contentSize - PAN_MARGIN;
  const maxPan = PAN_MARGIN;
  return Math.min(maxPan, Math.max(minPan, pan));
}

/**
 * Clamps pan so the (unscaled) content, once scaled by `zoom`, can never be
 * dragged entirely out of the viewport — a small margin of overscroll is
 * still allowed so the boundary doesn't feel like a hard wall.
 */
export function clampPan(
  panX: number,
  panY: number,
  zoom: number,
  contentWidth: number,
  contentHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): { panX: number; panY: number } {
  return {
    panX: clampPanAxis(panX, contentWidth * zoom, viewportWidth),
    panY: clampPanAxis(panY, contentHeight * zoom, viewportHeight),
  };
}

export function distanceBetween(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function midpointOf(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
