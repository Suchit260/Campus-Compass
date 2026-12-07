import { edges, floors, nodes } from '../data/rvceGraphData';
import type { Edge, Node, RouteResult, RouteStep } from '../types/navigation';

export interface Preferences {
  stepFree: boolean;
  monsoon: boolean;
  blocked: ReadonlySet<string>;
}

const adjacency = new Map<string, { neighbor: string; edge: Edge }[]>();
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
  if (edge.id === 'library-aiml' && from.id === 'LIBRARY')
    return 'Follow the footpath past the library toward the AIML glass doors.';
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
  start: string,
  goal: string,
  preferences: Preferences,
): RouteResult | undefined {
  if (!nodes[start] || !nodes[goal]) return;
  const candidates = new Set([start]);
  const best = new Map([[start, 0]]);
  const parent = new Map<string, { from: string; edge: Edge }>();
  const score = (id: string) =>
    best.get(id)! + estimate(nodes[id], nodes[goal]);

  while (candidates.size) {
    const at = Array.from(candidates).reduce((first, second) =>
      score(first) <= score(second) ? first : second,
    );
    if (at === goal) {
      const steps: RouteStep[] = [];
      let cursor = goal;
      while (cursor !== start) {
        const previous = parent.get(cursor)!;
        const from = nodes[previous.from];
        const to = nodes[cursor];
        steps.push({
          from,
          to,
          edge: previous.edge,
          instruction: instruction(from, to, previous.edge),
        });
        cursor = previous.from;
      }
      steps.reverse();
      const path = [nodes[start], ...steps.map((step) => step.to)];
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
        distanceMeters,
        minutes: Math.ceil(distanceMeters / 75 + waits),
      };
    }

    candidates.delete(at);
    for (const next of adjacency.get(at) ?? []) {
      const distance = best.get(at)! + cost(next.edge, preferences);
      if (distance >= (best.get(next.neighbor) ?? Infinity)) continue;
      best.set(next.neighbor, distance);
      parent.set(next.neighbor, { from: at, edge: next.edge });
      candidates.add(next.neighbor);
    }
  }
}

export function findRoute(
  start: string,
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
