import { useId, useState } from 'react';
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
    vertices: points,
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
  const [follow, setFollow] = useState(false);
  const material = useId();
  const fix = location && isOnMap(location.point) ? location : undefined;
  const next = liveRouting ? route.steps.find(({ from, to, edge }) =>
    from.layer === 'campus' && to.layer === 'campus' && edge.meters > 10,
  ) : undefined;
  const avatar = fix?.point ?? (position?.layer === 'campus' ? position.point : undefined);
  const walkingPath = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && movement?.length && movement.every(node => node.layer === 'campus')
    ? movement.map((node, index) => (index ? 'L' : 'M') + node.point.join(' ')).join(' ') : undefined;
  const [gateX, gateY] = nodes.GATE_1.point;
  const [approachX, approachY] = nodes.CSE_ENTRANCE.point;
  return (
    <div className={'journey-map ' + (follow ? 'journey-follow' : '')}>
    <div className="journey-view-switch" aria-label="Camera mode">
      <button aria-pressed={!follow} onClick={() => setFollow(false)}>Campus overview</button>
      <button aria-pressed={follow} disabled={!avatar} onClick={() => setFollow(true)}>Follow view</button>
    </div>
    <MapCanvas campus label="RVCE campus map, Bengaluru" location={avatar} follow={follow}>
      <defs>
        <linearGradient id={material} x2="1" y2="1"><stop stopColor="#a8eaff" /><stop offset=".45" stopColor="#428bda" /><stop offset="1" stopColor="#1d365d" /></linearGradient>
        <radialGradient id={material + '-skin'} cx=".3" cy=".25"><stop stopColor="#ffe7c9"/><stop offset="1" stopColor="#ac745b"/></radialGradient>
      </defs>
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
      {buildings.map(({ id, outline, name, x, y, vertices }) => (
        <g key={id}>
          <polygon points={outline} className="building-shadow" transform="translate(7 7)" />
          {vertices.map(([px, py], index) => {
            const [nx, ny] = vertices[(index + 1) % vertices.length];
            return <polygon key={index} className="building-wall" points={[[px,py],[nx,ny],[nx-5,ny-11],[px-5,py-11]].map(p => p.join(',')).join(' ')} />;
          })}
          <polygon transform="translate(-5 -11)" className={id === '1341013548' ? 'campus-building campus-building-target' : 'campus-building'} points={outline} />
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
        position={undefined}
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
      {avatar && (
        <g key={walkingPath ?? 'live'} className="journey-avatar" role="img" aria-label={fix ? 'Your walking avatar' : 'Simulated walking avatar'} transform={walkingPath ? undefined : 'translate(' + avatar.join(' ') + ')'}>
          {walkingPath && <animateMotion path={walkingPath} dur="4s" fill="freeze" />}
          <ellipse cy="3" rx="11" ry="5" fill="#050b16" opacity=".6" />
          <ellipse cy="3" rx="14" ry="7" fill="none" stroke="#73edff" strokeWidth="1.5" />
          <g className={walkingPath ? 'avatar-walking' : undefined}>
            <path d="M-4 -8 -5 0 M4 -8 5 0" stroke="#172f53" strokeWidth="5" strokeLinecap="round" />
            <path d="M-7 -21 -10 -11 M7 -21 10 -11" stroke="#79c8f1" strokeWidth="4" strokeLinecap="round" />
            <rect x="-7" y="-25" width="14" height="19" rx="6" fill={'url(#' + material + ')'} stroke="#a4dfff" strokeWidth=".7" />
            <circle cy="-31" r="6.5" fill={'url(#' + material + '-skin)'} />
            <path d="M-6 -33 Q-3 -42 6 -34" fill="#182337" />
            <rect x="-5" y="-22" width="10" height="12" rx="3" fill="#142d53" stroke="#5ea2e5" />
          </g>
        </g>
      )}
      {fix && (
        <g className="gps-marker" transform={`translate(${fix.point.join(' ')})`} role="img" aria-label="Your GPS position">
          {fix.accuracy <= 80 && <circle className="gps-accuracy" r={fix.accuracy * pixelsPerMeter} />}
          {fix.heading !== undefined && (
            <path className="gps-heading" d="M 0 -34 L 14 -10 L 0 -16 L -14 -10 Z" transform={`rotate(${fix.heading})`} />
          )}
          
        </g>
      )}
    </MapCanvas>
    </div>
  );
}
