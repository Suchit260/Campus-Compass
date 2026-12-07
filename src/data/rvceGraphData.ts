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
  {
    id: 'CS-001',
    name: 'Seminar Hall',
    category: 'Seminar hall',
    floor: 0,
    bounds: [145, 190, 180, 130],
  },
  {
    id: 'CSE-DESK',
    name: 'Department Help Desk',
    category: 'Help desk',
    floor: 0,
    bounds: [485, 190, 175, 130],
  },
  {
    id: 'CS-101',
    name: 'Data Structures Lab',
    category: 'Lab',
    floor: 1,
    bounds: [145, 190, 180, 130],
  },
  {
    id: 'CS-102',
    name: 'Faculty & HOD Cabin',
    category: 'Faculty',
    floor: 1,
    bounds: [485, 190, 175, 130],
  },
  {
    id: 'CS-201',
    name: 'Operating Systems Lab',
    category: 'Lab',
    floor: 2,
    bounds: [145, 190, 180, 130],
  },
  {
    id: 'CS-301',
    name: 'AIML Lecture Hall',
    category: 'Classroom',
    floor: 3,
    bounds: [145, 190, 180, 130],
  },
  {
    id: 'CS-302',
    name: 'Deep Learning & Project Lab',
    category: 'Lab',
    floor: 3,
    bounds: [485, 190, 175, 130],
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

node('GATE_1', 'Main Gate (Gate 1)', 'campus', [112, 496]);
node('ADMIN_JNC', 'Admin Fountain', 'campus', [235, 420]);
node('LIBRARY', 'Central Library', 'campus', [362, 335]);
node('COVERED_WALK', 'Sheltered Arcade', 'campus', [472, 242]);
node('CANTEEN', 'Main Canteen & Mingos', 'campus', [532, 426]);
node('CSE_ENTRANCE', 'CSE & AIML Entrance', 'campus', [636, 187]);
edge('gate-fountain', 'GATE_1', 'ADMIN_JNC', 75, 'outdoor', 'Admin Fountain');
edge(
  'fountain-library',
  'ADMIN_JNC',
  'LIBRARY',
  85,
  'outdoor',
  'Central Library',
);
edge(
  'library-aiml',
  'LIBRARY',
  'CSE_ENTRANCE',
  135,
  'outdoor',
  'CSE & AIML glass doors',
);
edge(
  'library-arcade',
  'LIBRARY',
  'COVERED_WALK',
  70,
  'outdoor',
  'Sheltered Arcade',
  true,
);
edge(
  'arcade-aiml',
  'COVERED_WALK',
  'CSE_ENTRANCE',
  100,
  'outdoor',
  'Sheltered Arcade',
  true,
);
edge(
  'fountain-canteen',
  'ADMIN_JNC',
  'CANTEEN',
  160,
  'outdoor',
  'Mingos Food Court',
);
edge(
  'canteen-aiml',
  'CANTEEN',
  'CSE_ENTRANCE',
  150,
  'outdoor',
  'CSE & AIML glass doors',
);

node('CSE_F0_ENTRY', 'Main Glass Lobby', 0, [135, 488]);
node('CSE_RAMP_F0', 'Accessible Entry Ramp', 0, [135, 365]);
edge(
  'front-steps',
  'CSE_ENTRANCE',
  'CSE_F0_ENTRY',
  5,
  'steps',
  'Main glass doors',
);
edge(
  'ramp-handoff',
  'CSE_ENTRANCE',
  'CSE_RAMP_F0',
  5,
  'entry',
  'Ramp entrance',
);
edge('ramp-west', 'CSE_RAMP_F0', 'CSE_W_F0', 10, 'ramp', 'Accessible ramp');
edge(
  'lobby-ramp',
  'CSE_F0_ENTRY',
  'CSE_RAMP_F0',
  13,
  'ramp',
  'Accessible ramp',
);
edge(
  'lobby-hall',
  'CSE_F0_ENTRY',
  'CSE_W_F0',
  12,
  'corridor',
  'Ground-floor lobby',
);

for (const { level, name } of floors) {
  const west = 'CSE_W_F' + level;
  const middle = 'CSE_M_F' + level;
  const east = 'CSE_E_F' + level;
  const stair = 'CSE_STAIR_B_F' + level;
  const lift = 'CSE_LIFT_F' + level;
  node(west, 'West Corridor', level, [235, 365]);
  node(middle, 'Central Corridor', level, [410, 365]);
  node(east, 'East Corridor', level, [572.5, 365]);
  node(stair, 'Staircase B · ' + name, level, [410, 465]);
  node(lift, 'Main Lift · ' + name, level, [572.5, 465]);
  edge(
    'west-center-' + level,
    west,
    middle,
    17,
    'corridor',
    'Central corridor',
  );
  edge('center-east-' + level, middle, east, 16, 'corridor', 'East corridor');
  edge('stair-door-' + level, middle, stair, 10, 'corridor', 'Staircase B');
  edge('lift-door-' + level, east, lift, 10, 'corridor', 'Main lift');
  if (level > 0) {
    edge(
      'stairs-' + level,
      'CSE_STAIR_B_F' + (level - 1),
      stair,
      18,
      'stairs',
      'Staircase B',
    );
    edge(
      'lift-' + level,
      'CSE_LIFT_F' + (level - 1),
      lift,
      12,
      'lift',
      'Main lift',
    );
  }
  for (const room of rooms.filter((room) => room.floor === level)) {
    const [x, y, width, height] = room.bounds;
    node(room.id, room.id + ' ' + room.name, level, [
      x + width / 2,
      y + height / 2,
    ]);
    edge(
      'door-' + room.id,
      x < 400 ? west : east,
      room.id,
      11,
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
  { title: 'Library walkway waterlogged', edgeIds: ['library-aiml'] },
  {
    title: 'Staircase B closed',
    edgeIds: edges
      .filter((item) => item.kind === 'stairs')
      .map((item) => item.id),
  },
];
