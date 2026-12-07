import { edges, nodes } from '../data/rvceGraphData';
import type { Node, RouteResult } from '../types/navigation';
import { MapCanvas, MapGrid, MapRoute } from './MapCanvas';

const buildings = [
  {
    x: 116,
    y: 307,
    width: 115,
    height: 67,
    name: 'Admin Block',
    fill: '#d3d7c2',
  },
  {
    x: 257,
    y: 220,
    width: 142,
    height: 79,
    name: 'Central Library',
    fill: '#d4dcc7',
  },
  {
    x: 520,
    y: 448,
    width: 147,
    height: 61,
    name: 'Main Canteen',
    fill: '#e8ddbf',
  },
  { x: 561, y: 523, width: 106, height: 35, name: 'Mingos', fill: '#e8ddbf' },
  {
    x: 555,
    y: 83,
    width: 160,
    height: 83,
    name: 'CSE & AIML',
    fill: '#a8cbb0',
  },
];
const trees = [
  [73, 394],
  [111, 422],
  [149, 423],
  [164, 462],
  [207, 474],
  [252, 486],
  [284, 469],
  [325, 441],
  [354, 472],
  [391, 494],
  [441, 476],
  [461, 507],
  [402, 370],
  [483, 361],
  [567, 339],
  [616, 317],
  [650, 303],
  [699, 280],
  [713, 332],
  [700, 360],
  [679, 387],
  [496, 131],
  [478, 151],
  [435, 165],
  [185, 210],
  [207, 182],
  [245, 159],
  [274, 134],
  [309, 136],
  [381, 137],
  [715, 196],
  [703, 232],
  [718, 482],
  [723, 521],
];
const labels = [
  { id: 'GATE_1', text: 'Gate 1', dx: 0, dy: 28 },
  { id: 'ADMIN_JNC', text: 'Fountain', dx: 0, dy: 28 },
  { id: 'COVERED_WALK', text: 'Sheltered walkway', dx: -8, dy: -21 },
  { id: 'CSE_ENTRANCE', text: 'AIML entrance', dx: 13, dy: 28 },
];

export function OutdoorCampusMap({
  route,
  blocked,
  position,
  movement,
}: {
  route: RouteResult;
  blocked: ReadonlySet<string>;
  position?: Node;
  movement?: Node[];
}) {
  return (
    <MapCanvas label="RVCE campus approach to the CSE and AIML block">
      <MapGrid />
      <path
        d="M68 473 61 290 144 191 269 124 413 104 554 56 713 56 752 145 748 473 700 561 482 566 277 533 136 555Z"
        fill="#e4ead2"
        stroke="#c6d2ba"
        strokeWidth="2"
      />
      <path
        d="M8 529 117 530 190 552 358 573 658 577 745 532 780 430M45 494 43 288 128 179 267 102 414 86 554 39 716 39 760 130 768 321"
        fill="none"
        stroke="#d4dac6"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M267 455 338 382 410 369 450 421 479 523 349 534 254 490Z M586 302 661 245 721 260 720 385 659 418 603 379Z"
        fill="#d6e3bd"
        stroke="#cfddbc"
        strokeWidth="2"
      />
      {trees.map(([x, y], index) => (
        <g key={x + ':' + y}>
          <circle
            cx={x}
            cy={y}
            r={index % 3 ? 8 : 11}
            fill={index % 3 ? '#bdceaa' : '#a9c5a0'}
          />
          <circle cx={x - 2} cy={y - 2} r="3" fill="#d1deb7" />
        </g>
      ))}
      <ellipse
        cx="226"
        cy="394"
        rx="21"
        ry="13"
        fill="#b4cfc6"
        stroke="#94b4a9"
        strokeWidth="2"
      />
      {edges
        .filter((edge) => edge.kind === 'outdoor')
        .map((edge) => {
          const [x1, y1] = nodes[edge.a].point;
          const [x2, y2] = nodes[edge.b].point;
          const line = { x1, y1, x2, y2 };
          const closed = blocked.has(edge.id);
          return (
            <g key={edge.id}>
              <line
                {...line}
                stroke="#b8c6af"
                strokeWidth="21"
                strokeLinecap="round"
              />
              <line
                {...line}
                stroke={closed ? '#e6a69a' : '#fbf8e8'}
                strokeWidth="15"
                strokeLinecap="round"
              />
              {(edge.covered || closed) && (
                <line
                  {...line}
                  stroke={closed ? '#a43f35' : '#8aa989'}
                  strokeWidth="3"
                  strokeDasharray="5 8"
                />
              )}
            </g>
          );
        })}
      {buildings.map(({ x, y, width, height, name, fill }) => (
        <g key={name}>
          <rect
            x={x + 5}
            y={y + 7}
            width={width}
            height={height}
            rx="4"
            fill="#aab79d"
            opacity=".55"
          />
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx="4"
            fill={fill}
            stroke="#91a68e"
            strokeWidth="2"
          />
          <rect
            x={x + 8}
            y={y + 8}
            width={width - 16}
            height={height - 16}
            rx="2"
            fill="none"
            stroke="#f4f7e9"
            strokeWidth="2"
            opacity=".6"
          />
          <text
            x={x + width / 2}
            y={y + height / 2 + 5}
            textAnchor="middle"
            className="map-building"
          >
            {name}
          </text>
        </g>
      ))}
      <MapRoute
        layer="campus"
        route={route}
        position={position}
        movement={movement}
      />
      {labels.map(({ id, text, dx, dy }) => {
        const [x, y] = nodes[id].point;
        return (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              r="4"
              fill="#174b40"
              stroke="#fff"
              strokeWidth="2"
            />
            <text
              x={x + dx}
              y={y + dy}
              textAnchor="middle"
              className="map-label"
            >
              {text}
            </text>
          </g>
        );
      })}
      <text x="103" y="111" className="map-caption">
        RVCE / CAMPUS APPROACH
      </text>
    </MapCanvas>
  );
}
