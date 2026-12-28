import { ParticleBackground } from './components/ParticleBackground';
import { JourneyHome } from './components/JourneyHome';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock3,
  CodeXml,
  Footprints,
  Layers3,
  LocateFixed,
  Map,
  MapPin,
  Navigation,
  Route,
  ShieldAlert,
  TriangleAlert,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { ArchitectureDrawer } from './components/ArchitectureDrawer';
import { DemoSimulatorBar } from './components/DemoSimulatorBar';
import { IndoorFloorPlan } from './components/IndoorFloorPlan';
import { ObstacleReportModal } from './components/ObstacleReportModal';
import { OutdoorCampusMap } from './components/OutdoorCampusMap';
import { RoutePlanner } from './components/RoutePlanner';
import { distance, isOnMap } from './data/campusCoordinates';
import { edges, floors, migrateOutdoorAlert, nodes, rooms } from './data/rvceGraphData';
import type {
  CrowdAlert,
  FloorLevel,
  Layer,
  SensorTelemetry,
} from './types/navigation';
import { findRoute, liveCampusInstruction, matchCampusPosition } from './utils/astarPathfinder';
import { useCampusLocation } from './utils/useCampusLocation';

const tabs = [
  { key: 'home', label: 'Home', icon: Map },
  { key: 'navigate', label: 'Navigate', icon: Navigation },
  { key: 'floors', label: 'Floor Explorer', icon: Layers3 },
  { key: 'alerts', label: 'Live Alerts', icon: Bell },
  { key: 'system', label: 'System Specs', icon: CodeXml },
] as const;
type Tab = (typeof tabs)[number]['key'];
const headings: Record<Tab, [title: string, description: string]> = {
  home: ['', ''],
  navigate: [
    'Find your way to AIML',
    'Walking routes across RVCE, Bengaluru and indoor plans for the AIML block.',
  ],
  floors: [
    'Explore the floors',
    'Select a room in the CSE & AIML block to see its details or start a route.',
  ],
  alerts: [
    'Live alerts',
    'Report and resolve obstacles to update routes on this device.',
  ],
  system: [
    'System specs',
    'Inspect the offline graph, routing rules, and simulated floor readings.',
  ],
};
const storageKey = 'navicamp.aiml.alerts.v1';
const baselinePressure = 912.4;
const initialTelemetry: SensorTelemetry = {
  pressure: baselinePressure,
  altitude: 0,
  steps: 0,
};
const knownEdges = new Set(edges.map((edge) => edge.id));

function loadAlerts(): CrowdAlert[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.filter(
      (alert): alert is CrowdAlert =>
        alert &&
        typeof alert.id === 'string' &&
        typeof alert.title === 'string' &&
        typeof alert.createdAt === 'number' &&
        typeof alert.confirmations === 'number' &&
        Array.isArray(alert.edgeIds) &&
        alert.edgeIds.length > 0 &&
        alert.edgeIds.every((id: unknown) => typeof id === 'string'),
    ).map((alert) => ({
      ...alert,
      edgeIds: migrateOutdoorAlert(alert.edgeIds),
    })).filter((alert) => alert.edgeIds.every((id) => knownEdges.has(id)));
  } catch {
    return [];
  }
}

function FloorSelector({
  floor,
  onChange,
}: {
  floor: FloorLevel;
  onChange: (floor: FloorLevel) => void;
}) {
  return (
    <div className="segmented" aria-label="Floor">
      {floors.map((item) => (
        <button
          key={item.level}
          title={item.name}
          aria-pressed={floor === item.level}
          onClick={() => onChange(item.level)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [start, setStart] = useState('GATE_1');
  const [destination, setDestination] = useState('AIML-410');
  const [wheelchair, setWheelchair] = useState(false);
  const [liftRoute, setLiftRoute] = useState(false);
  const stepFree = wheelchair || liftRoute;
  const [monsoon, setMonsoon] = useState(false);
  const [alerts, setAlerts] = useState(loadAlerts);
  const [modal, setModal] = useState<'report' | 'inspector' | null>(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const [demo, setDemo] = useState(true);
  const [autoWalk, setAutoWalk] = useState(false);
  const [voice, setVoice] = useState(false);
  const [gps, setGps] = useState(false);
  const { fix, error: locationError } = useCampusLocation(gps);
  const [positionIndex, setPositionIndex] = useState(0);
  const [moveFrom, setMoveFrom] = useState(0);
  const [manualLayer, setManualLayer] = useState<Layer | null>(null);
  const [telemetry, setTelemetry] = useState(initialTelemetry);
  const [handoff, setHandoff] = useState('');
  const [directoryFloor, setDirectoryFloor] = useState<FloorLevel>(1);
  const [selectedRoom, setSelectedRoom] = useState('AIML-201');
  const [offline, setOffline] = useState(
    Boolean(navigator.serviceWorker?.controller),
  );

  const blocked = useMemo(
    () => new Set(alerts.flatMap((alert) => alert.edgeIds)),
    [alerts],
  );
  const preferences = useMemo(
    () => ({ stepFree, monsoon, blocked }),
    [stepFree, monsoon, blocked],
  );
  const liveStart = useMemo(
    () => fix && fix.accuracy <= 55 && isOnMap(fix.point)
      ? matchCampusPosition(fix.point, preferences)
      : undefined,
    [fix, preferences],
  );
  const route = useMemo(
    () => findRoute(liveStart ?? start, destination, preferences),
    [liveStart, start, destination, preferences],
  );
  const nearEntrance = nodes[destination].layer !== 'campus' && Boolean(fix && fix.accuracy <= 35 && distance(fix.point, nodes.CSE_ENTRANCE.point) <= 42);
  const gpsStatus = locationError || (!fix ? 'Finding your location...'
    : !isOnMap(fix.point) ? 'Your location is outside the RVCE map.'
    : fix.accuracy > 55 ? 'GPS accuracy is too low for directions.'
    : liveStart ? 'GPS active' : 'Move closer to a mapped campus path.');
  const position = route.nodes[positionIndex];
  const arriving = Boolean(
    position && positionIndex === route.nodes.length - 1,
  );
  const step = route.steps[positionIndex];
  const guidance = gps
    ? nearEntrance
      ? 'At the AIML approach. Follow posted signs to the entrance.'
      : liveStart ? liveCampusInstruction(route, fix?.heading) ?? 'No route available.' : gpsStatus
    : arriving
      ? 'You have arrived at ' + position.name + '.'
      : step?.instruction;
  const layer = manualLayer ?? position?.layer ?? nodes[start].layer;
  const movement =
    demo && moveFrom < positionIndex
      ? route.nodes.slice(moveFrom, positionIndex + 1)
      : [];
  const currentRoom = rooms.find((room) => room.id === selectedRoom)!;
  const voiceSupported = 'speechSynthesis' in window;

  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return;
    const update = () => setOffline(Boolean(worker.controller));
    update();
    worker.addEventListener('controllerchange', update);
    return () => worker.removeEventListener('controllerchange', update);
  }, []);

  useEffect(() => {
    if (!voice || !guidance || !voiceSupported || tab !== 'navigate') return;
    const utterance = new SpeechSynthesisUtterance(guidance);
    utterance.lang = 'en-IN';
    speechSynthesis.speak(utterance);
    return () => speechSynthesis.cancel();
  }, [voice, guidance, voiceSupported, tab]);

  function openTab(next: Tab) {
    setTab(next);
    window.scrollTo(0, 0);
  }

  function reset() {
    setAutoWalk(false);
    setPositionIndex(0);
    setMoveFrom(0);
    setManualLayer(null);
    setTelemetry(initialTelemetry);
    setHandoff('');
  }

  function toggleGps() {
    if (gps) {
      setGps(false);
      reset();
      return;
    }
    setDemo(false);
    setGps(true);
    reset();
    setManualLayer('campus');
  }

  function continueIndoors() {
    const entryRoute = findRoute('CSE_ENTRANCE', destination, preferences);
    setGps(false);
    setStart('CSE_ENTRANCE');
    reset();
    const firstStep = entryRoute.steps[0];
    if (firstStep && firstStep.to.layer !== 'campus') {
      setPositionIndex(1);
    }
  }

  function goTo(id: string) {
    setDestination(id);
    reset();
    if (tab !== 'navigate') openTab('navigate');
  }

  function saveReports(next: CrowdAlert[], routeChanged: boolean) {
    setAlerts(next);
    if (routeChanged) reset();
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }

  function confirmAlert(id: string) {
    saveReports(
      alerts.map((alert) =>
        alert.id === id
          ? { ...alert, confirmations: alert.confirmations + 1 }
          : alert,
      ),
      false,
    );
  }

  function report(title: string, edgeIds: string[]) {
    const existing = alerts.find(
      (alert) =>
        alert.title === title && alert.edgeIds.join() === edgeIds.join(),
    );
    if (existing) confirmAlert(existing.id);
    else {
      const createdAt = Date.now();
      saveReports(
        [
          {
            id:
              globalThis.crypto?.randomUUID?.() ??
              createdAt + ':' + edgeIds.join('-'),
            title,
            edgeIds,
            createdAt,
            confirmations: 0,
          },
          ...alerts,
        ],
        true,
      );
    }
    setModal(null);
  }

  let demoEnd = positionIndex + 1;
  let action: string | undefined;
  if (step) {
    const from = step.from.layer;
    const to = step.to.layer;
    if (from === 'campus' && to === 'campus') {
      while (
        route.steps[demoEnd]?.to.layer === 'campus' &&
        route.steps[demoEnd]?.from.layer === 'campus'
      )
        demoEnd++;
      action = 'Walk outdoor path';
    } else if (from === 'campus' || to === 'campus') {
      action = 'Cross building entrance';
    } else if (from !== to) {
      action =
        step.edge.kind === 'lift'
          ? 'Take lift to ' + floors[to].label
          : 'Walk stairs to ' + floors[to].label;
    } else {
      while (route.steps[demoEnd]?.to.layer === from) demoEnd++;
      action =
        demoEnd === route.steps.length
          ? 'Arrive at room'
          : 'Walk indoor corridor';
    }
  }

  useEffect(() => {
    if (!autoWalk || !demo || gps || tab !== 'navigate') return;
    if (arriving) { setAutoWalk(false); return; }
    const previous = route.steps[positionIndex - 1];
    const duration = previous ? Math.max(1000, previous.edge.meters / 18 * 1000 + 150) : 200;
    const timer = window.setTimeout(() => advance(positionIndex + 1), duration);
    return () => window.clearTimeout(timer);
  }, [autoWalk, demo, gps, tab, positionIndex, route, arriving]);

  function advance(end: number) {
    if (!step || !position) return;
    const next = route.nodes[end];
    if (!next) return;
    const elevation = (value: Layer) => (value === 'campus' ? 0 : value * 3.6);
    const altitude =
      telemetry.altitude + elevation(next.layer) - elevation(position.layer);
    const steps = route.steps
      .slice(positionIndex, end)
      .reduce(
        (total, item) =>
          total +
          (item.edge.kind === 'lift' ? 0 : Math.round(item.edge.meters / 0.72)),
        0,
      );
    setTelemetry({
      pressure: baselinePressure - altitude / 8.43,
      altitude,
      steps: telemetry.steps + steps,
    });
    setHandoff(
      position.layer === 'campus' && next.layer !== 'campus'
        ? 'Entrance crossed. Switched to the indoor map.'
        : position.layer !== 'campus' && next.layer === 'campus'
          ? 'Exited the block. Switched to the campus map.'
          : '',
    );
    setMoveFrom(positionIndex);
    setPositionIndex(end);
    setManualLayer(null);
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => openTab('home')}
            aria-label="NaviCamp home"
          >
            <img className="brand-mark" src={import.meta.env.BASE_URL + 'icon.svg'} alt="" />
            <span>
              <strong>NaviCamp</strong>
              <small>RVCE BENGALURU</small>
            </span>
          </button>
          {tab !== 'home' && <button className="back-to-story" onClick={() => openTab('home')}>Back to the journey</button>}
          <div className="header-actions">
            <span
              className="offline-status"
              role="status"
              aria-label={offline ? 'Offline ready' : 'Local graph'}
            >
              <WifiOff size={16} />
              <span>{offline ? 'Offline ready' : 'Local graph'}</span>
            </span>

          </div>
        </div>
      </header>

      <ParticleBackground />
      <main className="shell" id="main" onPointerMove={(event) => {
        document.documentElement.style.setProperty('--cursor-x', (event.clientX / window.innerWidth * 100) + '%');
        document.documentElement.style.setProperty('--cursor-y', (event.clientY / window.innerHeight * 100) + '%');
      }}>
        {tab === 'home' && <JourneyHome onExplore={() => openTab('navigate')} onFloors={() => openTab('floors')} onAlerts={() => openTab('alerts')} onSystem={() => openTab('system')} />}
        {tab !== 'home' && (
        <div className="page-heading">
          <span className="page-location">
            <MapPin size={14} /> CSE &amp; AIML BLOCK
          </span>
          <h1>{headings[tab][0]}</h1>
          <p>{headings[tab][1]}</p>
        </div>)}

        {tab === 'navigate' && (
          <div className="navigate-layout">
            <RoutePlanner
              start={start}
              destination={destination}
              gps={gps}
              wheelchair={wheelchair}
              liftRoute={liftRoute}
              monsoon={monsoon}
              onStart={(id) => {
                setGps(false);
                setStart(id);
                reset();
              }}
              onDestination={goTo}
              onWheelchair={() => {
                setWheelchair(!wheelchair);
                reset();
              }}
              onLiftRoute={() => {
                setLiftRoute(!liftRoute);
                reset();
              }}
              onRain={() => {
                setMonsoon(!monsoon);
                reset();
              }}
              settings={(
                <>
                  {voiceSupported && (
                    <button aria-pressed={voice} onClick={() => setVoice(!voice)}>
                      {voice ? <Volume2 size={18} /> : <VolumeX size={18} />}
                      <span>Voice guidance</span>
                      <span className="switch" aria-hidden="true" />
                    </button>
                  )}
                  <button aria-pressed={demo} onClick={() => {
                    if (!demo && gps) {
                      setGps(false);
                      reset();
                    }
                    setDemo(!demo);
                    setMoveFrom(positionIndex);
                  }}>
                    <Navigation size={18} />
                    <span>Demo simulator</span>
                    <span className="switch" aria-hidden="true" />
                  </button>
                </>
              )}
            />

            <section className="card map-panel" aria-label="Route map">
              <div className="map-header">
                <div className="card-heading">
                  <span className="card-icon">
                    <Map size={19} />
                  </span>
                  <div>
                    <h2>{layer === 'campus' ? 'Campus map' : 'Indoor plan'}</h2>
                    <p>
                      {layer === 'campus'
                        ? 'RV College of Engineering'
                        : floors[layer].name + ' · CSE & AIML'}
                    </p>
                  </div>
                </div>
                <div className="map-actions">
                  {(layer === 'campus' || gps) && (
                    <button className="button gps-button" aria-pressed={gps} onClick={toggleGps}>
                      <LocateFixed size={16} /> {gps ? 'Stop GPS' : 'Use GPS'}
                    </button>
                  )}
                  <div className="segmented" aria-label="Map layer">
                    <button
                      aria-pressed={layer === 'campus'}
                      onClick={() => setManualLayer('campus')}
                    >
                      Outdoor
                    </button>
                    <button
                      aria-pressed={layer !== 'campus'}
                      onClick={() => {
                        const preferred = position?.layer;
                        const target = nodes[destination].layer;
                        setManualLayer(
                          preferred !== undefined && preferred !== 'campus'
                            ? preferred
                            : target === 'campus'
                              ? 0
                              : target,
                        );
                      }}
                    >
                      Indoor
                    </button>
                  </div>
                </div>
              </div>
              {gps && (
                <div className="live-directions">
                  <div role="status">
                    <small>{gpsStatus}</small>
                    {guidance && guidance !== gpsStatus && <p>{guidance}</p>}
                  </div>
                  {nearEntrance && (
                    <button className="button button-primary" onClick={continueIndoors}>
                      Continue indoors <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              )}
              {layer !== 'campus' && (
                <div className="floor-controls">
                  <FloorSelector floor={layer} onChange={setManualLayer} />
                </div>
              )}
              {layer === 'campus' ? (
                <OutdoorCampusMap
                  route={route}
                  blocked={blocked}
                  position={gps ? undefined : position}
                  movement={movement}
                  location={fix}
                  liveRouting={Boolean(liveStart)}
                />
              ) : (
                <IndoorFloorPlan
                  key={layer}
                  floor={layer}
                  route={route}
                  position={position}
                  movement={movement}
                  selected={route.nodes.at(-1)?.id}
                />
              )}
              <div className={'map-legend' + (layer === 'campus' ? ' campus-legend' : '')}>
                <span>
                  <i className="legend-route" /> Route
                </span>
                <span>
                  <i className="legend-position" />{' '}
                  {gps && layer === 'campus' ? 'GPS position' : demo ? 'Simulated position' : 'Current step'}
                </span>
                {layer === 'campus' ? (
                  <a className="map-note" href="https://www.openstreetmap.org/copyright">
                    &copy; OpenStreetMap contributors
                  </a>
                ) : (
                  <>
                    <span><i style={{ background: '#a3e635' }} /> Elevation</span>
                    <span><i style={{ background: '#22a7f0' }} /> Depression</span>
                    <span><i style={{ background: '#7c4a1d' }} /> Doors</span>
                    <span className="map-note">Schematic map</span>
                  </>
                )}
              </div>
              {demo && (
                <DemoSimulatorBar
                  telemetry={telemetry}
                  action={action}
                  onAdvance={() => advance(demoEnd)}
                  running={autoWalk}
                  onPlay={() => {
                    if (arriving) reset();
                    setAutoWalk(true);
                  }}
                  onReset={reset}
                />
              )}
            </section>

            <section className="card directions" aria-label="Directions">
              <div className="card-heading">
                <span className="card-icon">
                  <Route size={19} />
                </span>
                <div>
                  <h2>Route guidance</h2>
                  <p>{route.nodes.at(-1)?.name ?? nodes[destination].name}</p>
                </div>
              </div>
              {route.warning && (
                <p role="status" className="warning">
                  <TriangleAlert size={17} />
                  {route.warning}
                </p>
              )}
              {route.nodes.length > 0 && (
                <div className="route-stats">
                  <span>
                    <Footprints size={16} /> {route.distanceMeters} m
                  </span>
                  <span>
                    <Clock3 size={16} /> {route.minutes} min
                  </span>
                </div>
              )}
              {!gps && (
                <div className="next-direction" aria-live="polite">
                  <small>
                    {arriving ? 'ARRIVED' : (step?.edge.landmark ?? 'DIRECTION')}
                  </small>
                  <p>{guidance ?? 'No route available.'}</p>
                  {handoff && <p className="handoff">{handoff}</p>}
                </div>
              )}
              {!gps && !demo && step && (
                <button
                  className="button button-primary"
                  onClick={() => advance(positionIndex + 1)}
                >
                  Next step <ArrowRight size={16} />
                </button>
              )}
              {route.steps.length > 0 && (
                <details>
                  <summary>
                    All directions <ChevronDown size={16} />
                  </summary>
                  <ol>
                    {route.steps.map((item, index) => (
                      <li
                        key={item.edge.id + item.from.id}
                        aria-current={
                          index === positionIndex ? 'step' : undefined
                        }
                      >
                        {item.instruction}
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </section>
          </div>
        )}

        {tab === 'floors' && (
          <div className="explore-layout">
            <section className="card map-panel">
              <div className="map-header">
                <div className="card-heading">
                  <span className="card-icon">
                    <Layers3 size={18} />
                  </span>
                  <div>
                    <h2>CSE &amp; AIML floor plan</h2>
                    <p>{floors[directoryFloor].name} · Schematic map</p>
                  </div>
                </div>
                <FloorSelector
                  floor={directoryFloor}
                  onChange={(level) => {
                    setDirectoryFloor(level);
                    setSelectedRoom(
                      rooms.find((room) => room.floor === level)?.id ?? rooms[0].id,
                    );
                  }}
                />
              </div>
              <IndoorFloorPlan
                key={directoryFloor}
                floor={directoryFloor}
                onSelect={setSelectedRoom}
                selected={selectedRoom}
              />
            </section>
            <section className="card content-card">
              <h2>Room directory</h2>
              <div className="room-list">
                {rooms
                  .filter((room) => room.floor === directoryFloor)
                  .map((room) => (
                    <button
                      key={room.id}
                      aria-pressed={room.id === selectedRoom}
                      onClick={() => setSelectedRoom(room.id)}
                    >
                      <span>
                        <strong>{room.id}</strong>
                        <small>{room.name}</small>
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  ))}
              </div>
              <div className="selected-room">
                <span>{currentRoom.category}</span>
                <h3>{currentRoom.name}</h3>
                <button
                  className="button button-primary"
                  onClick={() => goTo(currentRoom.id)}
                >
                  Navigate here <ArrowUpRight size={17} />
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === 'alerts' && (
          <section className="card content-card report-card">
            <div className="report-head">
              <div className="card-heading">
                <span className="card-icon alert-icon">
                  <ShieldAlert size={20} />
                </span>
                <div>
                  <h2>Active reports</h2>
                  <p>
                    {alerts.length} {alerts.length === 1 ? 'report' : 'reports'}{' '}
                    on this device
                  </p>
                </div>
              </div>
              <button
                className="button button-danger"
                onClick={() => setModal('report')}
              >
                <TriangleAlert size={17} /> Report obstacle
              </button>
            </div>
            {storageWarning && (
              <p role="status" className="warning">
                Storage is unavailable. Reports will last until you reload.
              </p>
            )}
            {alerts.length === 0 && (
              <p className="empty">
                <Check size={18} /> No active obstacles.
              </p>
            )}
            {alerts.map((alert) => (
              <article key={alert.id} className="alert-row">
                <div>
                  <h3>{alert.title}</h3>
                  <p>
                    {new Date(alert.createdAt).toLocaleString()} ·{' '}
                    {alert.confirmations}{' '}
                    {alert.confirmations === 1
                      ? 'confirmation'
                      : 'confirmations'}
                  </p>
                </div>
                <div>
                  <button
                    className="button button-secondary"
                    onClick={() => confirmAlert(alert.id)}
                  >
                    Confirm (+1)
                  </button>
                  <button
                    className="button button-secondary"
                    onClick={() =>
                      saveReports(
                        alerts.filter((item) => item.id !== alert.id),
                        true,
                      )
                    }
                  >
                    Mark resolved
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {tab === 'system' && (
          <div className="spec-grid">
            <section className="card content-card">
              <div className="card-heading">
                <span className="card-icon">
                  <Layers3 size={19} />
                </span>
                <div>
                  <h2>Dual-layer vector graph</h2>
                  <p>One campus approach and four indoor floors</p>
                </div>
              </div>
              <div className="spec-counts">
                <div>
                  <strong>{Object.keys(nodes).length}</strong>
                  <span>Nodes</span>
                </div>
                <div>
                  <strong>{edges.length}</strong>
                  <span>Edges</span>
                </div>
              </div>
              <p>
                A* searches the connected map. Step-free routing removes stair
                edges, and monsoon mode gives uncovered footpaths a 3.5× routing
                penalty.
              </p>
              <button
                className="button button-secondary"
                onClick={() => setModal('inspector')}
              >
                <CodeXml size={17} /> Open graph inspector
              </button>
            </section>
            <section className="card content-card">
              <div className="card-heading">
                <span className="card-icon">
                  <Activity size={19} />
                </span>
                <div>
                  <h2>Floor simulation</h2>
                  <p>Relative altitude and pressure</p>
                </div>
              </div>
              <div className="formula">Δh ≈ −8.43 × ΔP</div>
              <p>
                The simulator displays relative altitude in metres, pressure in
                hPa, and an estimated step count as you move through the route.
                You can also select a floor manually.
              </p>
            </section>
            <section className="card content-card">
              <div className="card-heading">
                <span className="card-icon">
                  <WifiOff size={19} />
                </span>
                <div>
                  <h2>Offline access</h2>
                  <p>Built-in map and routing data</p>
                </div>
              </div>
              <p>
                After a successful first load, the service worker caches the
                app. Maps, room search, routes, and device-local reports work
                offline. Voice guidance depends on the browser’s voices.
              </p>
              <p>
                The outdoor map uses OpenStreetMap. Indoor plans are schematic. Follow posted signs on campus.
              </p>
            </section>
          </div>
        )}
      </main>


      {modal === 'report' && (
        <ObstacleReportModal close={() => setModal(null)} report={report} />
      )}
      {modal === 'inspector' && (
        <ArchitectureDrawer
          close={() => setModal(null)}
          route={route}
          preferences={preferences}
        />
      )}
    </>
  );
}
