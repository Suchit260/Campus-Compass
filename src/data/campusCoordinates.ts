import campus from './rvceOutdoor.json';
import type { Point } from '../types/navigation';

export const mapWidth = 800;
export const mapHeight = 600;
export const pixelsPerMeter = 1;
const metersPerDegree = 111_195;
const center = [12.92312, 77.5006];
const longitudeScale = metersPerDegree * Math.cos(center[0] * Math.PI / 180);

export function project(latitude: number, longitude: number): Point {
  return [
    mapWidth / 2 + (longitude - center[1]) * longitudeScale * pixelsPerMeter,
    mapHeight / 2 - (latitude - center[0]) * metersPerDegree * pixelsPerMeter,
  ];
}

export function distance(a: Point, b: Point) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]) / pixelsPerMeter;
}

export function bearing(a: Point, b: Point) {
  return (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI + 360) % 360;
}

export function isOnMap([x, y]: Point) {
  return x >= 0 && x <= mapWidth && y >= 0 && y <= mapHeight;
}

export function polygonPoints(coordinates: readonly number[][]) {
  return coordinates.map(([lat, lon]) => project(lat, lon).join(',')).join(' ');
}

export const campusPoints = Object.fromEntries(
  Object.entries(campus.nodes).map(([id, [lat, lon]]) => [id, project(lat, lon)]),
);
export { campus };
