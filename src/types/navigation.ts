export type FloorLevel = 0 | 1 | 2 | 3;
export type Layer = 'campus' | FloorLevel;
export type Point = readonly [x: number, y: number];

export interface Node {
  id: string;
  name: string;
  point: Point;
  layer: Layer;
}

export interface Edge {
  id: string;
  a: string;
  b: string;
  meters: number;
  kind: 'outdoor' | 'corridor' | 'entry' | 'steps' | 'ramp' | 'stairs' | 'lift';
  covered?: boolean;
  landmark: string;
}

export interface Room {
  id: string;
  name: string;
  label?: string;
  category: string;
  floor: FloorLevel;
  bounds: readonly [x: number, y: number, width: number, height: number];
  door?: readonly [x: number, y: number, width: number, height: number];
}

export interface Floor {
  level: FloorLevel;
  label: string;
  name: string;
}

export interface SensorTelemetry {
  pressure: number;
  altitude: number;
  steps: number;
}

export interface CrowdAlert {
  id: string;
  title: string;
  edgeIds: string[];
  confirmations: number;
  createdAt: number;
}

export interface RouteStep {
  edge: Edge;
  from: Node;
  to: Node;
  instruction: string;
}

export interface RouteResult {
  nodes: Node[];
  steps: RouteStep[];
  outdoorPath: Node[];
  indoorFloorsUsed: FloorLevel[];
  distanceMeters: number;
  minutes: number;
  warning?: string;
}
