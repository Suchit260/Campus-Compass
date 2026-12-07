import { ArrowUpRight, Navigation, Layers3, LocateFixed } from 'lucide-react';
import { OutdoorCampusMap } from './OutdoorCampusMap';
import type { RouteResult } from '../types/navigation';

export function JourneyHome({ route, onExplore, onFloors }: {
  route: RouteResult; onExplore: () => void; onFloors: () => void;
}) {
  return <section className="journey-home" aria-label="Welcome to NaviCamp">
    <div className="journey-intro">
      <span className="journey-eyebrow">RVCE · BENGALURU</span>
      <h1>Your campus.<br /><span>Your next adventure.</span></h1>
      <p>From your first step at the gate to the right classroom. Explore RVCE, follow your route, and find your way inside.</p>
      <button className="journey-start" onClick={onExplore}>Start exploring <ArrowUpRight size={22} /></button>
      <button className="journey-floor-link" onClick={onFloors}>Explore indoor floors <ArrowUpRight size={16} /></button>
    </div>
    <div className="journey-preview">
      <div className="journey-preview-title"><span><i /> A little campus. A big journey.</span><span>RVCE</span></div>
      <OutdoorCampusMap route={route} blocked={new Set()} position={route.nodes[0]} liveRouting={false} />
      <div className="journey-preview-caption"><Navigation size={16} /> Gate 1 to AIML <span>Find your way forward</span></div>
    </div>
    <div className="journey-features">
      <article><Navigation /><h2>See the way ahead</h2><p>A raised campus map with a clear path to your destination.</p></article>
      <article><LocateFixed /><h2>Move at your pace</h2><p>Follow your location outdoors or try a simulated walkthrough.</p></article>
      <article><Layers3 /><h2>Find your floor</h2><p>Continue indoors with room search and step-free route options.</p></article>
    </div>
  </section>;
}
