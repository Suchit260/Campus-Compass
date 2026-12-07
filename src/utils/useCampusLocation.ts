import { useEffect, useState } from 'react';
import { bearing, distance, project } from '../data/campusCoordinates';
import type { Point } from '../types/navigation';

export interface CampusFix {
  point: Point;
  accuracy: number;
  heading?: number;
}

export function useCampusLocation(enabled: boolean) {
  const [fix, setFix] = useState<CampusFix>();
  const [error, setError] = useState('');
  const supported = window.isSecureContext && 'geolocation' in navigator;

  useEffect(() => {
    if (!enabled || !supported) return;
    let active = true;
    let headingReference: Point | undefined;
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!active) return;
        const point = project(coords.latitude, coords.longitude);
        setError('');
        if (coords.heading !== null && Number.isFinite(coords.heading)) {
          headingReference = point;
          setFix({ point, accuracy: coords.accuracy, heading: coords.heading });
          return;
        }
        const previous = headingReference ?? point;
        const moved = distance(previous, point) >= Math.max(5, coords.accuracy);
        if (moved || !headingReference) headingReference = point;
        setFix((last) => ({
          point,
          accuracy: coords.accuracy,
          heading: moved ? bearing(previous, point) : last?.heading,
        }));
      },
      ({ code }) => {
        if (!active) return;
        setFix(undefined);
        setError(
          code === 1 ? 'Location permission is blocked. Allow it in your browser to use GPS.'
            : 'Waiting for a GPS fix. Try moving outdoors.',
        );
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 15000 },
    );

    return () => {
      active = false;
      navigator.geolocation.clearWatch(watch);
      setFix(undefined);
      setError('');
    };
  }, [enabled, supported]);

  return {
    fix: enabled ? fix : undefined,
    error: enabled && !supported ? 'GPS requires a secure page and a browser with location support.' : error,
  };
}
