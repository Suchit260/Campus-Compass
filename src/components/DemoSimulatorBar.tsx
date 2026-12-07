import { ArrowRight, FlaskConical, RotateCcw } from 'lucide-react';
import type { SensorTelemetry } from '../types/navigation';

export function DemoSimulatorBar({
  telemetry,
  action,
  onAdvance,
  onReset,
  running,
  onPlay,
}: {
  telemetry: SensorTelemetry;
  action?: string;
  onAdvance: () => void;
  onReset: () => void;
  running: boolean;
  onPlay: () => void;
}) {
  const altitude = telemetry.altitude;
  return (
    <section className="demo-strip" aria-label="Route simulator">
      <div className="demo-name">
        <FlaskConical size={18} />
        <div>
          <h2>Demo simulator</h2>
          <p>Simulated readings</p>
        </div>
      </div>
      <dl className="sensor-grid">
        <div>
          <dt>Pressure</dt>
          <dd>
            {telemetry.pressure.toFixed(1)} <small>hPa</small>
          </dd>
        </div>
        <div>
          <dt>Altitude Δ</dt>
          <dd>
            {altitude > 0 ? '+' : ''}
            {altitude.toFixed(1)} <small>m</small>
          </dd>
        </div>
        <div>
          <dt>Steps</dt>
          <dd>{telemetry.steps}</dd>
        </div>
      </dl>
      <div className="demo-buttons">
        <button className="button button-primary" onClick={onPlay} disabled={running}>
          {running ? 'Walking to your destination...' : 'Play full journey'}
        </button>
        <button
          className="button button-light"
          onClick={onAdvance}
          disabled={!action || running}
        >
          {action ?? 'Route complete'} {action && <ArrowRight size={16} />}
        </button>
        <button
          className="button button-icon button-outline-light"
          onClick={onReset}
          aria-label="Reset demo"
          title="Reset demo"
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </section>
  );
}
