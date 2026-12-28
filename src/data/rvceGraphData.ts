import { campus, campusPoints, distance } from './campusCoordinates';
import type {
  Edge,
  Floor,
  Layer,
  Node,
  Point,
  Room,
} from '../types/navigation';

export const floors: Floor[] = [
  { level: 0, label: 'G', name: 'Ground floor' },
  { level: 1, label: '1F', name: 'First floor' },
  { level: 2, label: '2F', name: 'Second floor' },
  { level: 3, label: '3F', name: 'Third floor' },
];

export const rooms: Room[] = [
  // Ground floor
  {
    id: 'GF-LOBBY',
    name: 'Ground Floor & MCA Lobby',
    label: 'Ground Floor & MCA',
    category: 'Lobby',
    floor: 0,
    bounds: [330, 290, 180, 100],
  },
  // 1st floor
  {
    id: 'F1-STAFF-1',
    name: 'Staff Room (1F North)',
    label: 'staff room',
    category: 'Staff',
    floor: 1,
    bounds: [184, 65, 100, 75],
    door: [222, 134, 24, 12],
  },
  {
    id: 'F1-STAFF-2',
    name: 'Staff Room (1F Mid)',
    label: 'staff room',
    category: 'Staff',
    floor: 1,
    bounds: [184, 145, 100, 70],
    door: [222, 209, 24, 12],
  },
  {
    id: 'F1-LECTURE',
    name: 'Lecture Hall',
    label: 'lecture hall',
    category: 'Classroom',
    floor: 1,
    bounds: [495, 65, 230, 80],
    door: [525, 139, 24, 12],
  },
  {
    id: 'MC-210',
    name: 'MC 210',
    label: 'MC 210',
    category: 'Classroom',
    floor: 1,
    bounds: [74, 195, 100, 62],
    door: [168, 214, 12, 24],
  },
  {
    id: 'F1-LADIES-WR',
    name: 'Ladies Washroom (1F)',
    label: 'Ladies\nwashroom',
    category: 'Washroom',
    floor: 1,
    bounds: [74, 267, 100, 52],
    door: [168, 281, 12, 24],
  },
  {
    id: 'MC-213',
    name: 'MC 213',
    label: 'MC 213',
    category: 'Classroom',
    floor: 1,
    bounds: [74, 329, 100, 58],
    door: [168, 346, 12, 24],
  },
  {
    id: 'MC-205',
    name: 'MC 205',
    label: 'MC 205',
    category: 'Classroom',
    floor: 1,
    bounds: [606, 155, 120, 68],
    door: [600, 177, 12, 24],
  },
  {
    id: 'F1-GENTS-WR',
    name: 'Gents Washroom (1F)',
    label: 'Gents\nwashroom',
    category: 'Washroom',
    floor: 1,
    bounds: [606, 232, 120, 58],
    door: [600, 249, 12, 24],
  },
  {
    id: 'AIML-203',
    name: 'AIML 203',
    label: 'AIML 203',
    category: 'Classroom',
    floor: 1,
    bounds: [606, 299, 120, 82],
    door: [600, 328, 12, 24],
  },
  {
    id: 'MC-202',
    name: 'MC 202',
    label: 'MC 202',
    category: 'Classroom',
    floor: 1,
    bounds: [606, 390, 120, 66],
    door: [600, 411, 12, 24],
  },
  {
    id: 'AIML-201',
    name: 'AIML 201',
    label: 'AIML 201',
    category: 'Classroom',
    floor: 1,
    bounds: [606, 465, 120, 84],
    door: [600, 495, 12, 24],
  },
  // 2nd floor
  {
    id: 'BOSTON-LAB',
    name: 'Boston Lab',
    label: 'BOSTON\nLAB',
    category: 'Lab',
    floor: 2,
    bounds: [74, 65, 100, 145],
    door: [168, 155, 12, 24],
  },
  {
    id: 'F2-STAFF',
    name: 'Staff Room (Prof. Vijayalakshmi & Prof. Anupama)',
    label: 'staff room\nProf. Vijayalakshmi\nProf. Anupama',
    category: 'Staff',
    floor: 2,
    bounds: [184, 65, 115, 68],
    door: [256, 127, 24, 12],
  },
  {
    id: 'AIML-LAB-1',
    name: 'AIML Lab 1',
    label: 'AIML LAB 1',
    category: 'Lab',
    floor: 2,
    bounds: [308, 65, 110, 115],
    door: [316, 174, 24, 12],
  },
  {
    id: 'MC-305',
    name: 'MC 305',
    label: 'MC 305',
    category: 'Classroom',
    floor: 2,
    bounds: [606, 105, 120, 74],
    door: [600, 148, 12, 24],
  },
  {
    id: 'F2-GENTS-WR',
    name: 'Gents Washroom (2F)',
    label: 'gents\nwashroom',
    category: 'Washroom',
    floor: 2,
    bounds: [74, 228, 100, 60],
    door: [168, 246, 12, 24],
  },
  {
    id: 'AIML-LAB-2',
    name: 'AIML Lab 2',
    label: 'AIML Lab 2',
    category: 'Lab',
    floor: 2,
    bounds: [74, 304, 100, 64],
    door: [168, 324, 12, 24],
  },
  {
    id: 'F2-STAFF-WR',
    name: 'Staff Washroom Ladies (2F)',
    label: 'staff\nwashroom\nLADIES',
    category: 'Washroom',
    floor: 2,
    bounds: [606, 198, 120, 74],
    door: [600, 212, 12, 24],
  },
  {
    id: 'MC-303',
    name: 'MC 303',
    label: 'MC 303',
    category: 'Classroom',
    floor: 2,
    bounds: [606, 294, 120, 78],
    door: [600, 321, 12, 24],
  },
  {
    id: 'HOD-CABIN',
    name: 'HOD Cabin',
    label: 'HOD cabin',
    category: 'Faculty',
    floor: 2,
    bounds: [606, 382, 120, 166],
    door: [600, 405, 12, 24],
  },
  {
    id: 'AIML-OFFICE',
    name: 'AIML Office',
    label: 'Aiml office',
    category: 'Office',
    floor: 2,
    bounds: [430, 448, 130, 100],
    door: [460, 442, 24, 12],
  },
  // 3rd floor
  {
    id: 'AIML-410',
    name: 'AIML 410',
    label: 'AIML 410',
    category: 'Classroom',
    floor: 3,
    bounds: [84, 65, 290, 96],
    door: [368, 118, 12, 24],
  },
  {
    id: 'F3-STAFF-MH',
    name: 'Staff Room (Prof. Manasa & Prof. Harshitha)',
    label: 'Staff room\nProf Manasa\nProf harshitha',
    category: 'Staff',
    floor: 3,
    bounds: [258, 161, 116, 54],
    door: [270, 209, 24, 12],
  },
  {
    id: 'F3-STAFF-SN',
    name: 'Staff Room (Prof. Somesh & Prof. Narasimha Reddy)',
    label: 'staff room\nProf somesh\nProf narasimha\nreddy',
    category: 'Staff',
    floor: 3,
    bounds: [415, 65, 115, 68],
    door: [524, 96, 12, 24],
  },
  {
    id: 'EI-408',
    name: 'EI 408',
    label: 'EI 408',
    category: 'Classroom',
    floor: 3,
    bounds: [586, 65, 140, 82],
    door: [608, 141, 24, 12],
  },
  {
    id: 'F3-LADIES-WR',
    name: 'Ladies Washroom (3F)',
    label: 'ladies\nwashroom',
    category: 'Washroom',
    floor: 3,
    bounds: [74, 185, 100, 62],
    door: [168, 204, 12, 24],
  },
  {
    id: 'AIML-415',
    name: 'AIML 415',
    label: 'AIML 415',
    category: 'Classroom',
    floor: 3,
    bounds: [74, 262, 100, 62],
    door: [168, 281, 12, 24],
  },
  {
    id: 'EI-416',
    name: 'EI 416',
    label: 'EI 416',
    category: 'Classroom',
    floor: 3,
    bounds: [74, 338, 100, 62],
    door: [168, 357, 12, 24],
  },
  {
    id: 'F3-STAFF-WR',
    name: 'Staff Washroom Gents (3F)',
    label: 'staff\nwashroom\nGENTS',
    category: 'Washroom',
    floor: 3,
    bounds: [606, 175, 120, 74],
    door: [600, 192, 12, 24],
  },
  {
    id: 'BT-405',
    name: 'BT 405',
    label: 'BT 405',
    category: 'Classroom',
    floor: 3,
    bounds: [606, 262, 120, 82],
    door: [600, 284, 12, 24],
  },
  {
    id: 'BT-403',
    name: 'BT 403',
    label: 'BT 403',
    category: 'Classroom',
    floor: 3,
    bounds: [606, 354, 120, 82],
    door: [600, 366, 12, 24],
  },
  {
    id: 'AIML-403',
    name: 'AIML 403',
    label: 'AIML 403',
    category: 'Classroom',
    floor: 3,
    bounds: [606, 446, 120, 102],
    door: [600, 462, 12, 24],
  },
  {
    id: 'F3-STAFF-VR',
    name: 'Staff Room (Prof. Viswavardhan & Prof. Rajesh)',
    label: 'staff room\nProf viswavardhan\nProf Rajesh',
    category: 'Staff',
    floor: 3,
    bounds: [245, 466, 265, 82],
    door: [452, 460, 24, 12],
  },
];

export const nodes: Record<string, Node> = {};
export const edges: Edge[] = [];

function node(id: string, name: string, layer: Layer, point: Point) {
  nodes[id] = { id, name, layer, point };
}

function edge(
  id: string,
  a: string,
  b: string,
  meters: number,
  kind: Edge['kind'],
  landmark: string,
  covered = false,
) {
  edges.push({ id, a, b, meters, kind, landmark, covered });
}

const campusNames: Record<keyof typeof campus.anchors, string> = {
  GATE_1: 'Main Gate (Gate 1)',
  ADMIN_JNC: 'Administration',
  LIBRARY: 'Central Library',
  CANTEEN: 'Mingos',
  CSE_ENTRANCE: 'AIML building approach',
};
const anchorIds = new Map<string, string>(Object.entries(campus.anchors).map(([id, osm]) => [osm, id]));
const wayEdges = new Map<string, string[]>();
const campusNamesByWay: Record<string, string> = {
  '1525677038': 'Main Gate walkway',
  '1226405411': 'Administration road',
  '1467524381': 'Library walkway',
  '1467524382': 'Mingos walkway',
  '1327820770': 'AIML approach road',
  '1341013555': 'Library connector',
};
for (const [osmId, point] of Object.entries(campusPoints)) {
  const anchor = anchorIds.get(osmId) as keyof typeof campusNames | undefined;
  node(anchor ?? osmId, anchor ? campusNames[anchor] : 'Campus junction', 'campus', point);
}
for (const way of campus.ways) {
  const edgeIds: string[] = [];
  const landmark = campusNamesByWay[way.id] ?? way.name ?? 'Campus path';
  for (let i = 1; i < way.nodes.length; i++) {
    const from = way.nodes[i - 1];
    const to = way.nodes[i];
    const meters = distance(campusPoints[from], campusPoints[to]);
    if (!meters) continue;
    const id = 'osm-' + way.id + '-' + from + '-' + to;
    edge(
      id,
      anchorIds.get(from) ?? from,
      anchorIds.get(to) ?? to,
      meters,
      way.kind === 'steps' ? 'steps' : 'outdoor',
      landmark,
      way.covered,
    );
    edgeIds.push(id);
  }
  wayEdges.set(way.id, edgeIds);
}

node('CSE_F0_ENTRY', 'Main Glass Lobby', 0, [400, 440]);
node('CSE_RAMP_F0', 'Accessible Entry Ramp', 0, [280, 440]);
node('CSE_STAIR_B_F0', 'Stairs to 1st floor · Ground floor', 0, [500, 155]);
node('CSE_LIFT_F0', 'Main Lift · Ground floor', 0, [265, 165]);
node('GF-LOBBY', 'GF-LOBBY Ground Floor & MCA Lobby', 0, [420, 340]);

edge('front-steps', 'CSE_ENTRANCE', 'CSE_F0_ENTRY', 5, 'steps', 'Main entrance stairs');
edge('ramp-handoff', 'CSE_ENTRANCE', 'CSE_RAMP_F0', 5, 'entry', 'Ramp entrance');
edge('lobby-ramp', 'CSE_F0_ENTRY', 'CSE_RAMP_F0', 10, 'ramp', 'Accessible ramp');
edge('lobby-hall', 'CSE_F0_ENTRY', 'GF-LOBBY', 10, 'corridor', 'Ground floor lobby');
edge('ramp-lobby', 'CSE_RAMP_F0', 'GF-LOBBY', 12, 'ramp', 'Accessible ramp');
edge('lobby-stair-0', 'GF-LOBBY', 'CSE_STAIR_B_F0', 14, 'corridor', 'Stairs to 1st floor');
edge('lobby-lift-0', 'GF-LOBBY', 'CSE_LIFT_F0', 14, 'corridor', 'Main lift');

for (const { level, name } of floors) {
  if (level === 0) continue;
  const nw = 'CSE_NW_F' + level;
  const ne = 'CSE_NE_F' + level;
  const sw = 'CSE_SW_F' + level;
  const se = 'CSE_SE_F' + level;
  const stair = 'CSE_STAIR_B_F' + level;
  const lift = 'CSE_LIFT_F' + level;

  node(nw, 'North-West Corridor · ' + name, level, [214, 180]);
  node(ne, 'North-East Corridor · ' + name, level, [573, 180]);
  node(sw, 'South-West Corridor · ' + name, level, [214, 430]);
  node(se, 'South-East Corridor · ' + name, level, [573, 430]);
  node(stair, 'Stairs · ' + name, level, [122, 420]);
  node(lift, 'Main Lift · ' + name, level, [122, 520]);

  edge('north-corridor-' + level, nw, ne, 22, 'corridor', 'North corridor');
  edge('east-corridor-' + level, ne, se, 20, 'corridor', 'East corridor');
  edge('south-corridor-' + level, se, sw, 22, 'corridor', 'South corridor');
  edge('west-corridor-' + level, sw, nw, 20, 'corridor', 'West corridor');
  edge('stair-door-' + level, sw, stair, 8, 'corridor', 'Staircase');
  edge('lift-door-' + level, sw, lift, 10, 'corridor', 'Main lift');

  edge(
    'stairs-' + level,
    'CSE_STAIR_B_F' + (level - 1),
    stair,
    18,
    'stairs',
    'Staircase',
  );
  edge(
    'lift-' + level,
    'CSE_LIFT_F' + (level - 1),
    lift,
    12,
    'lift',
    'Main lift',
  );

  const hubs = [
    { id: nw, point: [214, 180] as Point },
    { id: ne, point: [573, 180] as Point },
    { id: sw, point: [214, 430] as Point },
    { id: se, point: [573, 430] as Point },
  ];

  for (const room of rooms.filter((room) => room.floor === level)) {
    const [x, y, width, height] = room.bounds;
    const center: Point = [x + width / 2, y + height / 2];
    node(room.id, room.name, level, center);
    const doorPoint: Point = room.door
      ? [room.door[0] + room.door[2] / 2, room.door[1] + room.door[3] / 2]
      : center;
    const nearest = hubs.reduce((best, hub) =>
      distance(doorPoint, hub.point) < distance(doorPoint, best.point) ? hub : best,
    );
    edge(
      'door-' + room.id,
      nearest.id,
      room.id,
      Math.max(4, Math.round(distance(doorPoint, nearest.point) / 14)),
      'corridor',
      room.name,
    );
  }
}

export const starts = [
  'GATE_1',
  'ADMIN_JNC',
  'LIBRARY',
  'CANTEEN',
  'CSE_ENTRANCE',
  'CSE_F0_ENTRY',
  ...rooms.map((room) => room.id),
].map((id) => nodes[id]);

export const presets = [
  {
    title: 'Main lift out of service',
    edgeIds: edges
      .filter((item) => item.kind === 'lift')
      .map((item) => item.id),
  },
  { title: 'Library walkway waterlogged', edgeIds: wayEdges.get('1467524381')! },
  {
    title: 'Staircase B closed',
    edgeIds: edges
      .filter((item) => item.kind === 'stairs')
      .map((item) => item.id),
  },
];

export const reportablePaths = [
  ...Object.entries(campusNamesByWay).map(([way, label]) => ({
    label,
    edgeIds: wayEdges.get(way)!,
  })),
  ...edges.filter((path) => !path.id.startsWith('osm-')).map((path) => ({
    label: nodes[path.a].name + ' → ' + nodes[path.b].name,
    edgeIds: [path.id],
  })),
];

const formerOutdoorEdges: Record<string, string> = {
  'gate-fountain': '1525677038',
  'fountain-library': '1467524381',
  'library-aiml': '1467524381',
  'library-arcade': '1341013555',
  'arcade-aiml': '1327820770',
  'fountain-canteen': '1467524382',
  'canteen-aiml': '1327820770',
};

export function migrateOutdoorAlert(edgeIds: string[]) {
  return [...new Set(edgeIds.flatMap((id) => wayEdges.get(formerOutdoorEdges[id]) ?? [id]))];
}
