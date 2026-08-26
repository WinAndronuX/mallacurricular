export interface Point {
  x: number;
  y: number;
}

/**
 * A box in "offset space": pixel coordinates relative to a positioned
 * ancestor (via offsetLeft/offsetTop/offsetWidth/offsetHeight), which,
 * unlike getBoundingClientRect, are unaffected by CSS transforms such as
 * zoom scaling applied to that ancestor.
 */
export interface OffsetBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Cubic bezier "d" attribute connecting two points, curving horizontally. */
export function cubicBezierPath(from: Point, to: Point): string {
  const dx = Math.abs(to.x - from.x) * 0.5;
  return `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`;
}

/** Right-middle edge of a box. */
export function rightEdge(box: OffsetBox): Point {
  return {
    x: box.left + box.width,
    y: box.top + box.height / 2,
  };
}

/** Left-middle edge of a box. */
export function leftEdge(box: OffsetBox): Point {
  return {
    x: box.left,
    y: box.top + box.height / 2,
  };
}
