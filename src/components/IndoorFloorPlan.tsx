import { floors, rooms } from '../data/rvceGraphData';
import type { FloorLevel, Node, RouteResult } from '../types/navigation';
import { MapCanvas, MapGrid, MapRoute } from './MapCanvas';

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
  return (
    <MapCanvas label={layer.name + ' plan of the CSE and AIML block'}>
      <MapGrid indoor />
      <text x="94" y="105" className="map-caption">
        CSE &amp; AIML / {layer.name.toUpperCase()}
      </text>
      <rect
        x="100"
        y="140"
        width="595"
        height="378"
        rx="8"
        fill="#f9faf4"
        stroke="#759385"
        strokeWidth="4"
      />
      <path
        d={
          floor === 0
            ? 'M135 488 235 365H660M135 488V365H235M410 365V469M572.5 365V469'
            : 'M146 365H660M410 365V469M572.5 365V469'
        }
        fill="none"
        stroke="#dae8db"
        strokeWidth="46"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {floor === 0 && (
        <g>
          <path
            d="M135 474V382"
            stroke="#719d84"
            strokeWidth="3"
            strokeDasharray="5 5"
          />
          <text x="159" y="475" className="map-label">
            Main lobby
          </text>
          <text x="148" y="400" className="map-label">
            Ramp
          </text>
        </g>
      )}
      <rect
        x="370"
        y="434"
        width="80"
        height="63"
        rx="4"
        fill="#f4e8c9"
        stroke="#b99b5e"
        strokeWidth="2"
      />
      <path
        d="M392 463h12v-7h12v-7h12"
        fill="none"
        stroke="#8b6d34"
        strokeWidth="3"
      />
      <text x="410" y="486" textAnchor="middle" className="map-label">
        Stairs B
      </text>
      <rect
        x="532.5"
        y="434"
        width="80"
        height="63"
        rx="4"
        fill="#f4e8c9"
        stroke="#b99b5e"
        strokeWidth="2"
      />
      <path
        d="m556.5 459 7-8 7 8m4 0 7 8 7-8"
        fill="none"
        stroke="#8b6d34"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="572.5" y="486" textAnchor="middle" className="map-label">
        Lift
      </text>
      {rooms
        .filter((room) => room.floor === floor)
        .map((room) => {
          const [x, y, width, height] = room.bounds;
          const center = x + width / 2;
          const active = selected === room.id || position?.id === room.id;
          return (
            <g
              key={room.id}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={room.id + ' ' + room.name}
              className={onSelect ? 'room-hit' : undefined}
              onClick={() => onSelect?.(room.id)}
              onKeyDown={(event) => {
                if (onSelect && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  onSelect(room.id);
                }
              }}
            >
              <polygon
                points={`${x},${y} ${x + width},${y} ${x + width},${y + height} ${x},${y + height}`}
                fill={active ? '#c5e1ad' : '#e7efe2'}
                stroke={active ? '#347656' : '#8da993'}
                strokeWidth="2"
              />
              <path
                d={`M${center - 13} ${y + height}h26`}
                stroke="#f9faf4"
                strokeWidth="5"
              />
              <text
                x={center}
                y={y + 34}
                textAnchor="middle"
                className="map-building"
              >
                {room.id}
              </text>
              <text
                x={center}
                y={y + 57}
                textAnchor="middle"
                className="map-label"
              >
                {room.category}
              </text>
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
