import { ArrowDown, ArrowUpRight, Layers3, Bell, CodeXml, Navigation } from 'lucide-react';
import { CampusScene } from './CampusScene';

export function JourneyHome({ onExplore, onFloors, onAlerts, onSystem }: {
  onExplore: () => void; onFloors: () => void; onAlerts: () => void; onSystem: () => void;
}) {
  return <div className="campus-story">
    <section className="story-opening">
      <div className="story-copy">
        <span className="journey-eyebrow">RVCE · BENGALURU</span>
        <h1>Your campus.<br /><span>Your next adventure.</span></h1>
        <p>From your first step at the gate to the right classroom. Explore RVCE, follow your route, and find your way inside.</p>
        <a className="scroll-invitation" href="#find-your-way">Every journey starts with a little uncertainty <ArrowDown size={18}/></a>
      </div>
      <div className="story-stage"><CampusScene story /><span className="story-scene-caption">A new campus. A familiar question.</span></div>
    </section>
    <section className="story-chapter" id="find-your-way">
      <span className="journey-eyebrow">WHERE DO I GO FROM HERE?</span>
      <h2>A few wrong turns.<br /><span>One clearer way forward.</span></h2>
      <p>The next class is somewhere ahead. NaviCamp brings the paths, buildings, and rooms together so you can spend less time looking and more time getting there.</p>
      <div className="story-path" aria-hidden="true"><i/><i/><i/><i/><Navigation size={32}/></div>
    </section>
    <section className="story-destinations" aria-label="Explore NaviCamp">
      <article><Layers3/><span>INSIDE THE BUILDING</span><h2>The right room.<br />On the right floor.</h2><p>Explore floor plans and choose a room before you head inside.</p><button onClick={onFloors}>Explore floors <ArrowUpRight size={18}/></button></article>
      <article><Bell/><span>ALONG THE WAY</span><h2>A blocked path?<br />Find another way.</h2><p>Check local obstacle reports and adjust your route as things change.</p><button onClick={onAlerts}>View live alerts <ArrowUpRight size={18}/></button></article>
      <article><CodeXml/><span>BEHIND THE JOURNEY</span><h2>Built to keep<br />you moving.</h2><p>Learn how offline maps, GPS guidance, and step-free routes work.</p><button onClick={onSystem}>Explore the project <ArrowUpRight size={18}/></button></article>
    </section>
    <section className="story-finale">
      <span className="journey-eyebrow">YOUR JOURNEY STARTS HERE</span>
      <h2>Found your direction?<br /><span>Let's take the first step.</span></h2>
      <p>Open your walking view, choose a destination, and follow the blue path.</p>
      <button className="journey-start" onClick={onExplore}>Navigate campus <ArrowUpRight size={22}/></button>
    </section>
  </div>;
}
