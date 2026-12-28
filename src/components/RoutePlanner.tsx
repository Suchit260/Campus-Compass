import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  CloudRain,
  LocateFixed,
  MapPin,
  Search,
} from 'lucide-react';
import { nodes, rooms, starts } from '../data/rvceGraphData';

export function RoutePlanner({
  start,
  destination,
  gps,
  wheelchair,
  liftRoute,
  monsoon,
  onStart,
  onDestination,
  onWheelchair,
  onLiftRoute,
  onRain,
  settings,
}: {
  start: string;
  destination: string;
  gps: boolean;
  wheelchair: boolean;
  liftRoute: boolean;
  monsoon: boolean;
  onStart: (id: string) => void;
  onDestination: (id: string) => void;
  onWheelchair: () => void;
  onLiftRoute: () => void;
  onRain: () => void;
  settings: ReactNode;
}) {
  const search = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState('');
  const destinations = [
    ...['GATE_1', 'ADMIN_JNC', 'LIBRARY', 'CANTEEN', 'CSE_ENTRANCE'].map(id => ({
      id, name: nodes[id].name, category: 'Campus',
    })),
    ...rooms,
  ];
  const matches = destinations.filter((room) =>
    (room.id + ' ' + room.name + ' ' + room.category)
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );

  useEffect(() => {
    const input = search.current;
    if (!editing && input && document.activeElement === input) {
      input.select();
    }
  }, [editing]);

  function openSearch() {
    if (editing) return;
    setQuery('');
    setEditing(true);
  }

  function closeSearch() {
    search.current?.focus();
    setEditing(false);
  }

  function choose(room: string) {
    setEditing(false);
    onDestination(room);
  }

  return (
    <section className="card planner" aria-label="Plan your route">
      <h2>Plan your route</h2>
      <label className="field-label" htmlFor="route-start">
        Starting point
      </label>
      <div className="field">
        <LocateFixed size={17} />
        <select
          id="route-start"
          value={gps ? 'gps' : start}
          onChange={(event) => onStart(event.target.value)}
        >
          {gps && <option value="gps" disabled>Current location</option>}
          {starts.map((node) => (
            <option value={node.id} key={node.id}>
              {node.name}
            </option>
          ))}
        </select>
        <ChevronDown size={15} className="field-end" />
      </div>
      <label className="field-label" htmlFor="route-destination">
        Destination
      </label>
      <div
        className="search-field"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setEditing(false);
        }}
        onKeyDown={(event) => {
          if (editing && event.key === 'Escape') {
            event.preventDefault();
            closeSearch();
          }
        }}
      >
        <div className="field">
          <MapPin size={17} />
          <input
            id="route-destination"
            ref={search}
            autoComplete="off"
            value={editing ? query : nodes[destination].name}
            placeholder="Search room code or name"
            aria-expanded={editing}
            aria-controls={editing ? 'destination-results' : undefined}
            onFocus={openSearch}
            onClick={openSearch}
            onChange={(event) => {
              setQuery(event.target.value);
              setEditing(true);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && editing && matches.length) {
                choose(matches[0].id);
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                if (editing) {
                  event.currentTarget
                    .closest('.search-field')
                    ?.querySelector<HTMLButtonElement>(
                      '#destination-results button',
                    )
                    ?.focus();
                } else {
                  openSearch();
                }
              }
            }}
          />
          <Search size={16} className="field-end" />
        </div>
        {editing && (
          <div id="destination-results" className="room-results">
            {matches.map((room) => (
              <button
                key={room.id}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  search.current?.focus();
                  choose(room.id);
                }}
              >
                <strong>{room.id}</strong>
                <span>{room.name}</span>
              </button>
            ))}
            {matches.length === 0 && <p>No rooms match your search.</p>}
          </div>
        )}
      </div>
      <button className="wheelchair-route" aria-pressed={wheelchair} onClick={onWheelchair}>
        <span aria-hidden="true" className="wheelchair-symbol">&#9855;</span>
        <span>Wheelchair route<small>Use ramps and lifts</small></span>
        <span className="switch" aria-hidden="true" />
      </button>
      <button className="wheelchair-route" aria-pressed={liftRoute} onClick={onLiftRoute}>
        <ArrowUpDown size={22} aria-hidden="true" />
        <span>Lift route<small>Prefer lifts over stairs</small></span>
        <span className="switch" aria-hidden="true" />
      </button>
      {(wheelchair || liftRoute) && <p className="access-route-note" role="status">Stairs are excluded. Campus path surfaces and ramp gradients need on-site verification.</p>}
      <details className="preferences">
        <summary>Route options <ChevronDown size={15} /></summary>
        <button aria-pressed={monsoon} onClick={onRain}>
          <CloudRain size={18} />
          <span>Monsoon detour</span>
          <span className="switch" aria-hidden="true" />
        </button>
        {settings}
      </details>
    </section>
  );
}
