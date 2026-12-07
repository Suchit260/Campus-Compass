import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Crosshair, Minus, Plus } from 'lucide-react';
import type { Layer, Node, Point, RouteResult } from '../types/navigation';

const center: Point = [400, 300];
const initialView = { zoom: 1, x: 0, y: 0 };
type View = typeof initialView;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function constrain(zoom: number, x: number, y: number): View {
  const width = center[0] * (zoom - 1);
  const height = center[1] * (zoom - 1);
  return { zoom, x: clamp(x, -width, width), y: clamp(y, -height, height) };
}

function zoomAround(view: View, zoom: number, [x, y]: Point) {
  const factor = zoom / view.zoom;
  return constrain(zoom,
    x - center[0] - (x - center[0] - view.x) * factor,
    y - center[1] - (y - center[1] - view.y) * factor,
  );
}

function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point {
  const matrix = svg.getScreenCTM();
  if (!matrix) return center;
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return [point.x, point.y];
}

export function MapCanvas({
  label,
  children,
  campus = false,
  location,
  follow = false,
}: {
  label: string;
  children: ReactNode;
  campus?: boolean;
  location?: Point;
  follow?: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [view, setView] = useState(initialView);
  const currentView = useRef<View>(initialView);
  const maxZoom = campus ? 5 : 2.5;
  const drag = useRef<{ point: Point; view: View; pointer: number } | null>(null);

  function updateView(next: View) {
    currentView.current = next;
    setView(next);
  }

  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    function onWheel(event: WheelEvent) {
      if (!element) return;
      const current = currentView.current;
      const units = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 240 : 1;
      if (!event.ctrlKey && current.zoom > 1 && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        updateView(constrain(current.zoom, current.x - event.deltaX * units, current.y));
        return;
      }
      const delta = (event.ctrlKey ? -event.deltaY : event.deltaY) * units;
      const zoom = clamp(current.zoom * Math.exp(clamp(delta, -200, 200) * 0.0025), 1, maxZoom);
      if (zoom === current.zoom && !event.ctrlKey) return;
      event.preventDefault();
      updateView(zoomAround(current, zoom, svgPoint(element, event.clientX, event.clientY)));
    }
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [maxZoom]);

  function zoomBy(delta: number) {
    const current = currentView.current;
    updateView(zoomAround(current, clamp(current.zoom + delta, 1, maxZoom), center));
  }

  useEffect(() => {
    if (!campus) return;
    if (follow && location) {
      const zoom = 2.5;
      updateView(constrain(zoom, (400 - location[0]) * zoom, (300 - location[1]) * zoom));
    } else if (!follow) {
      updateView(initialView);
    }
  }, [campus, follow, location?.[0], location?.[1]]);

  function centerMap() {
    if (!location) {
      updateView(initialView);
      return;
    }
    const zoom = Math.max(view.zoom, 2.25);
    updateView(constrain(zoom,
      (center[0] - location[0]) * zoom,
      (center[1] - location[1]) * zoom,
    ));
  }

  return (
    <div className={campus ? 'map-canvas campus-map' : 'map-canvas'}>
      <svg
        ref={svg}
        viewBox="0 0 800 600"
        aria-label={label}
        style={{ touchAction: view.zoom > 1 ? 'none' : 'pan-y' }}
        onPointerDown={(event) => {
          if (
            view.zoom === 1 ||
            event.button !== 0 ||
            !event.isPrimary ||
            (event.target as Element).closest('[role="button"]')
          ) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = {
            point: svgPoint(event.currentTarget, event.clientX, event.clientY),
            view,
            pointer: event.pointerId,
          };
        }}
        onPointerMove={(event) => {
          const active = drag.current;
          if (active?.pointer !== event.pointerId) return;
          const [x, y] = svgPoint(event.currentTarget, event.clientX, event.clientY);
          updateView(constrain(active.view.zoom,
            active.view.x + x - active.point[0],
            active.view.y + y - active.point[1],
          ));
        }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        <g className={follow ? "following-camera" : undefined}
          transform={`translate(${400 + view.x} ${300 + view.y}) scale(${view.zoom}) translate(-400 -300)`}
        >
          {children}
        </g>
      </svg>
      <div className="map-compass" title="North">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 2 16 16l-6-3-6 3z" fill="currentColor" />
        </svg>
        N
      </div>
      <div className="zoom-controls" aria-label="Map view controls">
        <button type="button" disabled={view.zoom >= maxZoom}
          onClick={() => zoomBy(0.5)} aria-label="Zoom in" title="Zoom in">
          <Plus size={18} />
        </button>
        <button type="button" disabled={view.zoom === 1}
          onClick={() => zoomBy(-0.5)} aria-label="Zoom out" title="Zoom out">
          <Minus size={18} />
        </button>
        <button type="button" onClick={centerMap}
          aria-label={location ? 'Center on my location' : 'Reset map view'}
          title={location ? 'Center on my location' : 'Reset map view'}>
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
      {layer === 'campus' && route && (
        <g className="campus-route">
          {route.steps.filter(({ from, to }) => from.layer === 'campus' && to.layer === 'campus').map(({ from, to, edge }) => (
            <line key={edge.id + from.id} x1={from.point[0]} y1={from.point[1]} x2={to.point[0]} y2={to.point[1]} />
          ))}
        </g>
      )}
      {layer !== 'campus' && route?.steps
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
          <circle r="23" fill={layer === "campus" ? "#4e9fff" : "#9acf84"} opacity=".43" />
          <circle r="11" fill={layer === "campus" ? "#1773e9" : "#183f39"} stroke="#fff" strokeWidth="4" />
        </g>
      )}
    </g>
  );
}
