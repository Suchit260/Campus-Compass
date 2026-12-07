import { useEffect, useRef } from 'react';

export function ParticleBackground() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      if (reduced.matches) video.current?.pause();
      else void video.current?.play().catch(() => {});
    };
    update(); reduced.addEventListener('change', update);
    return () => reduced.removeEventListener('change', update);
  }, []);
  return <div className="video-world" aria-hidden="true">
    <video ref={video} autoPlay muted loop playsInline preload="auto" src={import.meta.env.BASE_URL + 'campus-background.mp4'} />
    <div className="video-shade" />
  </div>;
}
