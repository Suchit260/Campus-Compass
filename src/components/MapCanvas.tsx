import { useId, useRef, useState, type ReactNode } from 'react';
import { Crosshair, Minus, Plus } from 'lucide-react';
import type { Layer, Node, RouteResult } from '../types/navigation';

export function MapCanvas({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);

  function updateZoom(next: number) {
    setZoom(next);
    setPan({ x: 0, y: 0 });
  }

  return (
    <div className="map-canvas">
      <svg
        viewBox="0 0 800 600"
        aria-label={label}
        style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
        onPointerDown={(event) => {
          if (
            zoom === 1 ||
            event.button !== 0 ||
            (event.target as Element).closest('[role="button"]')
          )
            return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            left: pan.x,
            top: pan.y,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const scale = Math.min(
            event.currentTarget.clientWidth / 800,
            event.currentTarget.clientHeight / 600,
          );
          const x =
            drag.current.left + (event.clientX - drag.current.x) / scale;
          const y = drag.current.top + (event.clientY - drag.current.y) / scale;
          const limit = (value: number, max: number) =>
            Math.max(-max, Math.min(value, max));
          setPan({
            x: limit(x, 400 * (zoom - 1)),
            y: limit(y, 300 * (zoom - 1)),
          });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <g
          transform={`translate(${400 + pan.x} ${300 + pan.y}) scale(${zoom}) translate(-400 -300)`}
        >
          {children}
        </g>
      </svg>
      <div className="map-compass" title="Schematic north">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 2 16 16l-6-3-6 3z" fill="currentColor" />
        </svg>
        N
      </div>
      <div className="zoom-controls" aria-label="Map view controls">
        <button
          type="button"
          disabled={zoom >= 2.5}
          onClick={() => updateZoom(Math.min(zoom + 0.5, 2.5))}
          aria-label="Zoom in"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          disabled={zoom === 1}
          onClick={() => updateZoom(Math.max(zoom - 0.5, 1))}
          aria-label="Zoom out"
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          onClick={() => updateZoom(1)}
          aria-label="Reset map view"
        >
          <Crosshair size={17} />
        </button>
      </div>
    </div>
  );
}

export function MapGrid({ indoor = false }: { indoor?: boolean }) {
  const pattern = useId();
  return (
    <g>
      <defs>
        <pattern
          id={pattern}
          width="25"
          height="25"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M25 0H0v25"
            fill="none"
            stroke={indoor ? '#d5dfd7' : '#dce3cf'}
          />
        </pattern>
      </defs>
      <rect width="800" height="600" fill={indoor ? '#e9efe9' : '#edf0df'} />
      <rect width="800" height="600" fill={`url(#${pattern})`} />
    </g>
  );
}

export function MapRoute({
  layer,
  route,
  position,
  movement = [],
}: {
  layer: Layer;
  route?: RouteResult;
  position?: Node;
  movement?: Node[];
}) {
  const showPosition = position?.layer === layer;
  const animation =
    movement.length > 1 &&
    movement.every((node) => node.layer === layer) &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const path = movement
    .map((node, index) => (index ? 'L' : 'M') + node.point.join(' '))
    .join(' ');
  return (
    <g pointerEvents="none">
      {route?.steps
        .filter((step) => step.from.layer === layer && step.to.layer === layer)
        .map(({ from, to, edge }) => {
          const line = {
            x1: from.point[0],
            y1: from.point[1],
            x2: to.point[0],
            y2: to.point[1],
          };
          return (
            <g key={edge.id + from.id}>
              <line
                {...line}
                stroke="#fffef4"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <line
                {...line}
                stroke="#226c55"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <line
                {...line}
                stroke="#bee68f"
                strokeWidth="2"
                strokeDasharray="3 11"
                className="map-route-motion"
              />
            </g>
          );
        })}
      {showPosition && (
        <g
          key={position.id}
          transform={
            animation ? undefined : `translate(${position.point.join(' ')})`
          }
        >
          {animation && <animateMotion path={path} dur="720ms" fill="freeze" />}
          <circle r="23" fill="#9acf84" opacity=".43" />
          <circle r="11" fill="#183f39" stroke="#fff" strokeWidth="4" />
        </g>
      )}
    </g>
  );
}
