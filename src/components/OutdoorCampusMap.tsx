import { nodes, edges } from '../data/rvceGraphData';
import {
  bearing, campus, campusPoints, isOnMap, pixelsPerMeter, polygonPoints, project,
} from '../data/campusCoordinates';
import type { Node, RouteResult } from '../types/navigation';
import type { CampusFix } from '../utils/useCampusLocation';
import { MapCanvas, MapRoute } from './MapCanvas';

const campusWays = campus.ways.map((way) => ({
  id: way.id,
  kind: way.kind,
  points: way.nodes.map((node) => campusPoints[node].join(',')).join(' '),
}));

const buildings = campus.buildings.map((building) => {
  const points = building.points.map(([lat, lon]) => project(lat, lon));
  const center = points.reduce(([x, y], [px, py]) => [x + px, y + py], [0, 0]);
  return {
    ...building,
    outline: points.map((point) => point.join(',')).join(' '),
    x: center[0] / points.length,
    y: center[1] / points.length,
  };
});

const [roadX, roadY] = project(12.92483, 77.49905);
const secondaryLabels = new Set(['Civil Engineering', 'Mingos', 'Electronics', 'Medical Centre']);
const outdoorEdges = edges.filter((edge) => edge.id.startsWith('osm-'));

export function OutdoorCampusMap({
  route,
  blocked,
  position,
  movement,
  location,
  liveRouting,
}: {
  route: RouteResult;
  blocked: ReadonlySet<string>;
  position?: Node;
  movement?: Node[];
  location?: CampusFix;
  liveRouting: boolean;
}) {
  const fix = location && isOnMap(location.point) ? location : undefined;
  const next = liveRouting ? route.steps.find(({ from, to, edge }) =>
    from.layer === 'campus' && to.layer === 'campus' && edge.meters > 10,
  ) : undefined;
  const [gateX, gateY] = nodes.GATE_1.point;
  const [approachX, approachY] = nodes.CSE_ENTRANCE.point;
  return (
    <MapCanvas campus label="RVCE campus map, Bengaluru" location={fix?.point}>
      <rect width="800" height="600" className="campus-background" />
      <polygon className="campus-boundary" points={polygonPoints(campus.boundary)} />
      {campus.grounds.map(({ id, points }) =>
        <polygon key={id} className="campus-ground" points={polygonPoints(points)} />,
      )}
      {campus.roads.map(({ id, points }) =>
        <polyline key={id} className="campus-road" points={polygonPoints(points)} />,
      )}
      <text x={roadX} y={roadY} transform={`rotate(-49 ${roadX} ${roadY})`} className="campus-road-label">
        Mysore Road
      </text>
      {campusWays.map(({ id, kind, points }) =>
        <polyline key={id} className={`campus-way campus-way-${kind}`} points={points} />,
      )}
      {buildings.map(({ id, outline, name, x, y }) => (
        <g key={id}>
          <polygon className={id === '1341013548' ? 'campus-building campus-building-target' : 'campus-building'} points={outline} />
          {name && name !== 'AIML' && !secondaryLabels.has(name) && (
            <text x={x} y={y} className="campus-building-label" textAnchor="middle">{name}</text>
          )}
        </g>
      ))}
      {outdoorEdges.filter((edge) => blocked.has(edge.id)).map(({ id, a, b }) => {
        const [x1, y1] = nodes[a].point;
        const [x2, y2] = nodes[b].point;
        return <line key={id} className="campus-closure" x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      <MapRoute
        layer="campus"
        route={route}
        position={location ? undefined : position}
        movement={movement}
      />
      <g className="campus-landmark" transform={`translate(${gateX} ${gateY})`}>
        <circle r="4" />
        <text x="12" y="-10">Gate 1</text>
      </g>
      <g className="campus-landmark campus-destination" transform={`translate(${approachX} ${approachY})`}>
        <circle r="6" />
        <text x="-7" y="24" textAnchor="end">AIML approach</text>
      </g>
      {next && (
        <path
          className="campus-next-arrow"
          d="M 0 -9 L 6 4 L 0 1 L -6 4 Z"
          transform={`translate(${(next.from.point[0] + next.to.point[0]) / 2} ${(next.from.point[1] + next.to.point[1]) / 2}) rotate(${bearing(next.from.point, next.to.point)})`}
        />
      )}
      {fix && (
        <g className="gps-marker" transform={`translate(${fix.point.join(' ')})`} role="img" aria-label="Your GPS position">
          {fix.accuracy <= 80 && <circle className="gps-accuracy" r={fix.accuracy * pixelsPerMeter} />}
          {fix.heading !== undefined && (
            <path className="gps-heading" d="M 0 -34 L 14 -10 L 0 -16 L -14 -10 Z" transform={`rotate(${fix.heading})`} />
          )}
          <circle className="gps-dot" r="9" />
        </g>
      )}
    </MapCanvas>
  );
}
