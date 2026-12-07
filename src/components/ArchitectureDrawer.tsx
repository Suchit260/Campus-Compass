import { edges, nodes } from '../data/rvceGraphData';
import type { RouteResult } from '../types/navigation';
import { cost, type Preferences } from '../utils/astarPathfinder';
import { Dialog } from './Dialog';

export function ArchitectureDrawer({
  close,
  route,
  preferences,
}: {
  close: () => void;
  route: RouteResult;
  preferences: Preferences;
}) {
  const snapshot = {
    nodes: Object.keys(nodes).length,
    edges: edges.length,
    preferences: {
      stepFree: preferences.stepFree,
      monsoon: preferences.monsoon,
    },
    activePath: route.nodes.map((node) => node.id),
    outdoorPath: route.outdoorPath.map((node) => node.id),
    indoorFloorsUsed: route.indoorFloorsUsed,
    edgeWeights: Object.fromEntries(
      edges.map((edge) => {
        const weight = cost(edge, preferences);
        return [edge.id, Number.isFinite(weight) ? weight : 'blocked'];
      }),
    ),
  };
  return (
    <Dialog
      title="Graph inspector"
      subtitle="Active route and routing weights"
      onClose={close}
    >
      <p>
        Entrance edges connect the campus paths to the ground floor. Stairs and
        lifts connect floor layers.
      </p>
      <pre className="snapshot">{JSON.stringify(snapshot, null, 2)}</pre>
    </Dialog>
  );
}
