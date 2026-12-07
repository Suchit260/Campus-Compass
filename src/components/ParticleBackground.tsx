import { useEffect, useRef } from 'react';

export function ParticleBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext('2d');
    if (!context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const particles = Array.from({length:110},(_,i)=>({
      x:((i*137.51)%100)/100, y:((i*57.31)%100)/100, radius: i%4===0?2.2:1,
    }));
    let width=innerWidth,height=innerHeight,frame=0;
    const pointer={x:.5,y:.5};
    function resize(){width=innerWidth;height=innerHeight;element.width=width;element.height=height;}
    function move(event:PointerEvent){pointer.x=event.clientX/width;pointer.y=event.clientY/height;}
    resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});
    function paint(time:number){
      context!.clearRect(0,0,width,height);
      const t=reduced.matches?0:time*.00009;
      particles.forEach((p,i)=>{
        const x=((p.x+t*(.15+i%3*.07))%1)*width;
        const y=(((p.y-t*.24)%1+1)%1)*height;
        const dx=(pointer.x-.5)*20,dy=(pointer.y-.5)*20;
        context!.beginPath();context!.arc(x+dx,y+dy,p.radius*(1+.2*Math.sin(time*.001+i)),0,Math.PI*2);
        context!.fillStyle=i%3===0?'rgba(92,194,219,.75)':'rgba(129,172,255,.65)';context!.fill();
      });
      frame=requestAnimationFrame(paint);
    }
    frame=requestAnimationFrame(paint);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);};
  },[]);
  return <div className="particle-world" aria-hidden="true"><div className="particle-gradient"/><canvas ref={canvas}/></div>;
}
