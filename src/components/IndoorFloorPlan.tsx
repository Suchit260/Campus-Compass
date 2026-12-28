import { floors, rooms } from '../data/rvceGraphData';
import type { FloorLevel, Node, RouteResult } from '../types/navigation';
import { MapCanvas, MapGrid, MapRoute } from './MapCanvas';

function SlantedBlock({
  points,
  label,
  sublabel,
}: {
  points: string;
  label: string;
  sublabel?: string;
}) {
  const coords = points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(',').map(Number));
  const cx = coords.reduce((sum, [x]) => sum + x, 0) / coords.length;
  const cy = coords.reduce((sum, [, y]) => sum + y, 0) / coords.length;
  return (
    <g>
      <polygon
        points={points}
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />
      <text
        x={cx}
        y={sublabel ? cy - 4 : cy + 3}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill="#1e293b"
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={cx}
          y={cy + 9}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#1e293b"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
}

function DownArrow({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 8} ${y} h16 v12 h8 l-16 16 l-16 -16 h8 z`}
      fill="#0f172a"
    />
  );
}

function LiftBox({
  x,
  y,
  width,
  height,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="3"
        fill="#cbd5e1"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />
      <text
        x={x + width / 2}
        y={y + height / 2 + 4}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="#1e293b"
      >
        lift
      </text>
    </g>
  );
}

export function IndoorFloorPlan({
  floor,
  route,
  position,
  movement,
  selected,
  onSelect,
}: {
  floor: FloorLevel;
  route?: RouteResult;
  position?: Node;
  movement?: Node[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const layer = floors[floor];
  const floorRooms = rooms.filter((room) => room.floor === floor);

  return (
    <MapCanvas label={layer.name + ' plan of the AIML block'}>
      <MapGrid indoor />
      <text x="64" y="38" className="map-caption">
        AIML BLOCK / {layer.name.toUpperCase()}
      </text>

      {floor === 0 ? (
        <g>
          <rect
            x="58"
            y="52"
            width="684"
            height="510"
            rx="10"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="2.5"
          />
          <g transform="rotate(-40 265 165)">
            <LiftBox x={205} y={115} width={120} height={100} />
          </g>
          <SlantedBlock
            points="435,88 575,98 545,208 405,198"
            label="Stairs to enter 1st floor"
          />
          <SlantedBlock
            points="92,225 222,255 222,425 92,395"
            label="Stairs to enter AIML"
            sublabel="and MCA 1st floor"
          />
          <path
            d="M232 325 h34 v-12 l22 20 l-22 20 v-12 h-34 z"
            fill="#0f172a"
          />
        </g>
      ) : (
        <g>
          <rect
            x="58"
            y="52"
            width="684"
            height="510"
            rx="10"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="2.5"
          />

          {/* Central open space */}
          <rect
            x="256"
            y="218"
            width="222"
            height="190"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.5"
            strokeDasharray="7 5"
          />
          <text
            x="367"
            y="316"
            textAnchor="middle"
            fontSize="16"
            fontWeight="600"
            fill="#1e293b"
          >
            open space
          </text>
          <text
            x="512"
            y="313"
            textAnchor="middle"
            fontSize="24"
            fontWeight="700"
            fill="#0f172a"
            transform="rotate(90 512 313)"
          >
            {floor === 1 ? '1st floor' : floor === 2 ? '2nd floor' : '3rd floor'}
          </text>

          {floor === 1 && (
            <g>
              {/* Green elevation zone */}
              <rect
                x="286"
                y="65"
                width="96"
                height="86"
                fill="#a3e635"
                stroke="#4d7c0f"
                strokeWidth="1.5"
              />
              <text
                x="334"
                y="98"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#1a2e05"
              >
                Elevation
              </text>

              {/* Blue depression corridor */}
              <path
                d="M184 215 H380 V249 H236 V390 H184 Z"
                fill="#22a7f0"
                stroke="#0369a1"
                strokeWidth="1.5"
              />
              <text
                x="210"
                y="310"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#f8fafc"
                transform="rotate(-90 210 310)"
              >
                Depression
              </text>

              {/* Stairs between green elevation and blue depression */}
              <SlantedBlock
                points="286,126 382,144 382,174 286,156"
                label="stairs dn"
              />
              <SlantedBlock
                points="286,192 382,174 382,204 286,222"
                label="stairs down"
              />

              {/* Top open space */}
              <rect
                x="392"
                y="65"
                width="65"
                height="96"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <text
                x="424"
                y="113"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1e293b"
                transform="rotate(90 424 113)"
              >
                open space
              </text>

              {/* Left stairs & lift */}
              <SlantedBlock
                points="190,394 236,390 228,442 184,446"
                label="Stairs"
              />
              <SlantedBlock
                points="74,398 170,410 170,440 74,428"
                label="stairs to 1st floor"
              />
              <SlantedBlock
                points="74,444 170,456 170,486 74,474"
                label="stairs to 2nd floor"
              />
              <LiftBox x={74} y={494} width={96} height={54} />

              {/* Bottom stairs to Seminar hall */}
              <SlantedBlock
                points="250,466 445,466 420,536 225,536"
                label="stairs to Seminar hall"
              />
              <DownArrow x={324} y={536} />
            </g>
          )}

          {floor === 2 && (
            <g>
              {/* Top open space */}
              <rect
                x="426"
                y="70"
                width="74"
                height="96"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <text
                x="463"
                y="118"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1e293b"
                transform="rotate(90 463 118)"
              >
                open space
              </text>

              {/* Left stairs & lift */}
              <SlantedBlock
                points="74,390 170,402 170,434 74,422"
                label="stairs to 2nd floor"
              />
              <SlantedBlock
                points="74,440 170,452 170,484 74,472"
                label="stairs to 3rd floor"
              />
              <LiftBox x={74} y={494} width={96} height={54} />

              {/* Bottom stairs to BT AND EI */}
              <SlantedBlock
                points="232,464 402,464 380,536 210,536"
                label="stairs to BT AND EI"
              />
              <DownArrow x={296} y={536} />
            </g>
          )}

          {floor === 3 && (
            <g>
              {/* Left stairs & lift */}
              <SlantedBlock
                points="74,408 170,418 170,448 74,438"
                label="stairs to 3rd floor"
              />
              <SlantedBlock
                points="74,454 170,464 170,494 74,484"
                label="stairs to terrace"
              />
              <LiftBox x={74} y={502} width={96} height={48} />
            </g>
          )}
        </g>
      )}

      {/* Rooms & brown doors */}
      {floorRooms.map((room) => {
        const [x, y, width, height] = room.bounds;
        const center = x + width / 2;
        const midY = y + height / 2;
        const active = selected === room.id || position?.id === room.id;
        const lines = (room.label ?? room.id).split('\n');
        const fontSize = floor === 0 ? 14 : lines.length >= 3 ? 9.5 : 11;
        const lineHeight = lines.length >= 3 ? 12 : 14;
        const startY = midY - ((lines.length - 1) * lineHeight) / 2 + 3;
        return (
          <g
            key={room.id}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={room.name}
            className={onSelect ? 'room-hit' : undefined}
            onClick={() => onSelect?.(room.id)}
            onKeyDown={(event) => {
              if (onSelect && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                onSelect(room.id);
              }
            }}
          >
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              rx="2"
              fill={active ? '#c5e1ad' : floor === 0 ? 'rgba(203, 213, 225, 0.35)' : '#cbd5e1'}
              stroke={active ? '#347656' : '#94a3b8'}
              strokeWidth={active ? '2.5' : '1.5'}
            />
            <text
              x={center}
              y={startY}
              textAnchor="middle"
              fontSize={fontSize}
              fontWeight="700"
              fill="#0f172a"
            >
              {lines.map((line, index) => (
                <tspan key={index} x={center} dy={index === 0 ? 0 : lineHeight}>
                  {line}
                </tspan>
              ))}
            </text>
            {room.door && (
              <rect
                x={room.door[0]}
                y={room.door[1]}
                width={room.door[2]}
                height={room.door[3]}
                rx="1"
                fill="#7c4a1d"
                stroke="#451a03"
                strokeWidth="1"
              />
            )}
          </g>
        );
      })}

      <MapRoute
        layer={floor}
        route={route}
        position={position}
        movement={movement}
      />
    </MapCanvas>
  );
}
