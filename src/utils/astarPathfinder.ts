import { bearing, distance } from '../data/campusCoordinates';
import { edges, floors, nodes } from '../data/rvceGraphData';
import type { Edge, Node, Point, RouteResult, RouteStep } from '../types/navigation';

export interface Preferences {
  stepFree: boolean;
  monsoon: boolean;
  blocked: ReadonlySet<string>;
}

type Link = { neighbor: string; edge: Edge };
type RouteStart = string | { node: Node; links: Link[] };
const adjacency = new Map<string, Link[]>();
const campusEdges = edges.filter((edge) => nodes[edge.a].layer === 'campus' && nodes[edge.b].layer === 'campus');
for (const edge of edges) {
  for (const [start, neighbor] of [
    [edge.a, edge.b],
    [edge.b, edge.a],
  ]) {
    const entries = adjacency.get(start) ?? [];
    entries.push({ neighbor, edge });
    adjacency.set(start, entries);
  }
}

export function cost(edge: Edge, { stepFree, monsoon, blocked }: Preferences) {
  if (
    blocked.has(edge.id) ||
    (stepFree && ['steps', 'stairs'].includes(edge.kind))
  )
    return Infinity;
  if (edge.kind === 'lift') return edge.meters + 12;
  if (edge.kind === 'outdoor' && monsoon && !edge.covered)
    return edge.meters * 3.5;
  return edge.meters;
}

function estimate(at: Node, target: Node) {
  // Skip horizontal travel and price only the minimum layer transitions.
  const a = at.layer === 'campus' ? 0 : at.layer;
  const b = target.layer === 'campus' ? 0 : target.layer;
  return (
    12 * Math.abs(a - b) +
    (at.layer !== target.layer &&
    (at.layer === 'campus' || target.layer === 'campus')
      ? 5
      : 0)
  );
}

function instruction(from: Node, to: Node, edge: Edge): string {
  if (to.layer === 'campus' && from.layer !== 'campus')
    return 'Exit the block onto the campus footpath.';
  if (from.layer === 'campus' && to.layer !== 'campus') {
    return edge.kind === 'entry'
      ? 'Turn in at the accessible ramp to enter the block.'
      : 'Enter the block through the main glass doors.';
  }
  if (
    (edge.kind === 'stairs' || edge.kind === 'lift') &&
    to.layer !== 'campus'
  ) {
    return (
      'Take ' +
      (edge.kind === 'lift' ? 'the main lift' : 'Staircase B') +
      ' to ' +
      floors[to.layer].name.toLowerCase() +
      '.'
    );
  }
  if (from.layer === 'campus' && to.layer === 'campus') {
    const compass = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
    const direction = compass[Math.round(bearing(from.point, to.point) / 45) % compass.length];
    return 'Head ' + direction + ' for ' + Math.max(1, Math.round(edge.meters)) + ' m.';
  }
  if (edge.kind === 'ramp') return 'Follow the ramp to ' + to.name + '.';
  if (edge.kind === 'outdoor' && edge.covered)
    return 'Follow the sheltered walkway toward ' + to.name + '.';
  if (
    edge.id.startsWith('door-') &&
    !to.id.startsWith('CSE_W') &&
    !to.id.startsWith('CSE_E')
  )
    return 'Enter ' + to.name + '.';
  return 'Continue to ' + to.name + '.';
}

function search(
  origin: RouteStart,
  goal: string,
  preferences: Preferences,
): RouteResult | undefined {
  const start = typeof origin === 'string' ? origin : origin.node.id;
  const node = (id: string) => typeof origin !== 'string' && id === start ? origin.node : nodes[id];
  if (!node(start) || !nodes[goal]) return;
  const candidates = new Set([start]);
  const best = new Map([[start, 0]]);
  const parent = new Map<string, { from: string; edge: Edge }>();
  const score = (id: string) =>
    best.get(id)! + estimate(node(id), nodes[goal]);

  while (candidates.size) {
    const at = Array.from(candidates).reduce((first, second) =>
      score(first) <= score(second) ? first : second,
    );
    if (at === goal) {
      const steps: RouteStep[] = [];
      let cursor = goal;
      while (cursor !== start) {
        const previous = parent.get(cursor)!;
        const from = node(previous.from);
        const to = node(cursor);
        steps.push({
          from,
          to,
          edge: previous.edge,
          instruction: instruction(from, to, previous.edge),
        });
        cursor = previous.from;
      }
      steps.reverse();
      const path = [node(start), ...steps.map((step) => step.to)];
      const indoorFloorsUsed = Array.from(
        new Set(
          path.flatMap((node) => (node.layer === 'campus' ? [] : [node.layer])),
        ),
      );
      const distanceMeters = steps.reduce(
        (total, step) => total + step.edge.meters,
        0,
      );
      const waits =
        steps.filter((step) => step.edge.kind === 'lift').length * 0.2;
      return {
        nodes: path,
        steps,
        outdoorPath: path.filter((node) => node.layer === 'campus'),
        indoorFloorsUsed,
        distanceMeters: Math.round(distanceMeters),
        minutes: Math.ceil(distanceMeters / 75 + waits),
      };
    }

    candidates.delete(at);
    const neighbors = typeof origin !== "string" && at === start ? origin.links : adjacency.get(at) ?? [];
    for (const next of neighbors) {
      const distance = best.get(at)! + cost(next.edge, preferences);
      if (distance >= (best.get(next.neighbor) ?? Infinity)) continue;
      best.set(next.neighbor, distance);
      parent.set(next.neighbor, { from: at, edge: next.edge });
      candidates.add(next.neighbor);
    }
  }
}

export function findRoute(
  start: RouteStart,
  goal: string,
  preferences: Preferences,
): RouteResult {
  const route = search(start, goal, preferences);
  if (route) return route;
  const help =
    preferences.stepFree && goal !== 'CSE-DESK'
      ? search(start, 'CSE-DESK', preferences)
      : undefined;
  if (help)
    return {
      ...help,
      warning:
        'Step-free access to this room is unavailable. This route ends at the ground-floor help desk.',
    };
  return {
    nodes: [],
    steps: [],
    outdoorPath: [],
    indoorFloorsUsed: [],
    distanceMeters: 0,
    minutes: 0,
    warning:
      'No route is available. Change your route preferences or check active alerts.',
  };
}

export function matchCampusPosition(point: Point, preferences: Preferences) {
  let nearest: { edge: Edge; point: Point; gap: number } | undefined;
  for (const edge of campusEdges) {
    if (!Number.isFinite(cost(edge, preferences))) continue;
    const a = nodes[edge.a].point;
    const b = nodes[edge.b].point;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const fraction = Math.max(0, Math.min(1,
      ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy),
    ));
    const projected: Point = [a[0] + fraction * dx, a[1] + fraction * dy];
    const gap = distance(point, projected);
    if (gap <= 30 && (!nearest || gap < nearest.gap)) {
      nearest = { edge, point: projected, gap };
    }
  }
  if (!nearest) return;
  const match = nearest;
  const node: Node = { id: 'GPS_START', name: 'Current location', layer: 'campus', point: match.point };
  const links: Link[] = [match.edge.a, match.edge.b].map((neighbor) => ({
    neighbor,
    edge: {
      ...match.edge,
      a: node.id,
      b: neighbor,
      meters: distance(node.point, nodes[neighbor].point),
    },
  }));
  return { node, links };
}

export function liveCampusInstruction(route: RouteResult, heading?: number) {
  const step = route.steps.find(({ from, to, edge }) =>
    from.layer === 'campus' && to.layer === 'campus' && edge.meters >= 3,
  );
  if (!step) return route.steps.find(({ edge }) => edge.meters > 0)?.instruction;
  if (heading === undefined) return step.instruction;
  const turn = (bearing(step.from.point, step.to.point) - heading + 540) % 360 - 180;
  if (Math.abs(turn) >= 150) return 'Turn around to follow the blue route.';
  if (Math.abs(turn) >= 45) return turn < 0
    ? 'Turn left to follow the blue route.'
    : 'Turn right to follow the blue route.';
  return step.instruction;
}
