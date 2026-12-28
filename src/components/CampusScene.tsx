import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { campus, campusPoints, project } from '../data/campusCoordinates';
import type { Point, RouteResult } from '../types/navigation';

type SceneProps = { story?: boolean; point?: Point; route?: RouteResult; movement?: Point[]; heading?: number };
const vector = ([x, y]: Point, height = 0) => new THREE.Vector3(x - 400, height, y - 300);

export function CampusScene({ story = false, point, route, movement, heading }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef({ point, route, movement, heading });
  current.current = { point, route, movement, heading };
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const container = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: story }); }
    catch {
      try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: story, failIfMajorPerformanceCaveat: false }); }
      catch { setFailed(true); return; }
    }
    // Keep large laptop displays from multiplying the GPU workload.
    let quality = 1;
    const resolution = () => Math.min(devicePixelRatio, 1.5, Math.sqrt(1_400_000 / Math.max(1, container.clientWidth * container.clientHeight))) * quality;
    renderer.setPixelRatio(resolution());
    renderer.setClearColor(0x0c1930, story ? 0 : 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = story;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    if (!story) scene.fog = new THREE.Fog(0x0c1930, 95, 360);
    const camera = new THREE.PerspectiveCamera(58, 1, .1, 1200);
    scene.add(new THREE.HemisphereLight(0xc8eaff, 0x384c64, 2.5));
    const sun = new THREE.DirectionalLight(0xffe4c2, 3);
    sun.position.set(-30, 70, 40);
    sun.castShadow = story;
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.camera.left=-18;sun.shadow.camera.right=18;
    sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;
    sun.shadow.normalBias=.03;
    scene.add(sun);
    const materials: THREE.Material[] = [];
    const materialCache = new Map<string, THREE.MeshStandardMaterial>();
    const mat = (color: number, metalness = .1) => {
      const key = color + ':' + metalness;
      const existing = materialCache.get(key);
      if (existing) return existing;
      const material = new THREE.MeshStandardMaterial({ color, roughness: .55, metalness });
      materials.push(material); materialCache.set(key, material); return material;
    };
    const blue = mat(0x3287ef, .35), dark = mat(0x152b48), skin = mat(0xe7b492), white = mat(0xd1e2ed);
    function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, x: number, y: number, z: number) {
      const object = new THREE.Mesh(geometry, material); object.position.set(x,y,z); object.castShadow=true;object.receiveShadow=true;parent.add(object); return object;
    }
    const person = new THREE.Group(); scene.add(person);
    mesh(new THREE.CapsuleGeometry(.32,.75,8,16),blue,person,0,1.55,0);
    const head = mesh(new THREE.SphereGeometry(.29,24,20),skin,person,0,2.5,0);
    mesh(new THREE.SphereGeometry(.30,20,16,0,Math.PI*2,0,Math.PI*.48),dark,head,0,.03,0);
    const legs = [-1,1].map(side => mesh(new THREE.CapsuleGeometry(.15,.65,4,8),dark,person,side*.23,.55,0));
    const arms = [-1,1].map(side => mesh(new THREE.CapsuleGeometry(.12,.65,4,8),blue,person,side*.58,1.55,0));
    mesh(new THREE.BoxGeometry(.65,.8,.24),dark,person,0,1.55,-.4);
    mesh(new THREE.BoxGeometry(.23,.38,.06),white,person,.65,1.8,.24);
    const routeGroup = new THREE.Group(); scene.add(routeGroup);
    const pathMaterial = new THREE.MeshBasicMaterial({ color:0x40b7ff }); materials.push(pathMaterial);
    function segment(a: THREE.Vector3, b: THREE.Vector3, width: number, material: THREE.Material, parent: THREE.Object3D) {
      const delta = b.clone().sub(a);
      if (!delta.length()) return;
      const side = new THREE.Vector3(-delta.z,0,delta.x).normalize().multiplyScalar(width);
      const points = [a.clone().add(side),a.clone().sub(side),b.clone().add(side),b.clone().sub(side)];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      geometry.setIndex([0,2,1,1,2,3]);
      geometry.computeVertexNormals();
      material.side=THREE.DoubleSide;
      parent.add(new THREE.Mesh(geometry,material));
    }
    const roadMaterial = mat(0x5b7290);
    if (story) {
      mesh(new THREE.CylinderGeometry(10,10.4,.6,64),mat(0x233c5d,.3),scene,0,-.4,0);
      for (const x of [-4.5,4.5]) {
        mesh(new THREE.BoxGeometry(3.1,4,3.2),mat(x<0?0x6689ad:0x436a97),scene,x,2,-4.5);
        mesh(new THREE.BoxGeometry(3.5,.25,3.6),white,scene,x,4.15,-4.5);
        mesh(new THREE.BoxGeometry(3.3,.15,3.4),white,scene,x,.08,-4.5);
        mesh(new THREE.BoxGeometry(.8,1.2,.08),dark,scene,x,.6,-2.84);
        for (let row=0;row<3;row++) for(let col=0;col<3;col++)
          mesh(new THREE.BoxGeometry(.5,.55,.06),blue,scene,x-.9+col*.9,.9+row*1.05,-2.87);
      }
      for(const x of [-6.5,6.5]) {
        mesh(new THREE.CylinderGeometry(.14,.2,1.6),dark,scene,x,.8,2);
        mesh(new THREE.IcosahedronGeometry(1.2,1),mat(0x568e95),scene,x,2.2,2);
      }
      segment(new THREE.Vector3(0,.02,7),new THREE.Vector3(0,.02,-5),.7,roadMaterial,scene);
      segment(new THREE.Vector3(-5,.02,0),new THREE.Vector3(5,.02,0),.7,roadMaterial,scene);
      mesh(new THREE.CylinderGeometry(.07,.07,3),white,scene,2,1.5,0);
      const sign=mesh(new THREE.BoxGeometry(1.8,.5,.18),blue,scene,2.4,2.7,0);sign.rotation.y=.35;
      const labelCanvas=document.createElement('canvas');labelCanvas.width=128;labelCanvas.height=128;
      const ctx=labelCanvas.getContext('2d')!;ctx.font='bold 100px sans-serif';ctx.fillStyle='#b5e5ff';ctx.textAlign='center';ctx.fillText('?',64,104);
      const texture=new THREE.CanvasTexture(labelCanvas);
      const bubbleMaterial=new THREE.SpriteMaterial({map:texture,transparent:true});materials.push(bubbleMaterial);
      const bubble=new THREE.Sprite(bubbleMaterial);bubble.position.set(0,3.6,0);bubble.scale.set(1.1,1.1,1);person.add(bubble);
      person.scale.setScalar(1.6);
      camera.position.set(9,5.5,12);camera.lookAt(0,1,0);
    } else {
      const ground=mesh(new THREE.PlaneGeometry(1400,1400),mat(0x233c48),scene,0,-.08,0);ground.rotation.x=-Math.PI/2;
      for(const building of campus.buildings) {
        const shape=new THREE.Shape();
        building.points.forEach(([lat,lon],i)=>{const p=project(lat,lon);if(i===0)shape.moveTo(p[0]-400,-(p[1]-300));else shape.lineTo(p[0]-400,-(p[1]-300));});
        shape.closePath();
        const geometry=new THREE.ExtrudeGeometry(shape,{depth:building.id==='1341013548'?10:8,bevelEnabled:false});
        geometry.rotateX(-Math.PI/2);
        mesh(geometry,mat(building.id==='1341013548'?0x418ee2:0x6f8a9f),scene,0,0,0);
      }
      for(const way of campus.ways) for(let i=1;i<way.nodes.length;i++)
        segment(vector(campusPoints[way.nodes[i-1]],.04),vector(campusPoints[way.nodes[i]],.04),way.kind==='road'?1.8:.7,roadMaterial,scene);
    }
    // Batch static architecture and roads by material; the avatar stays animated.
    const staticGroups = new Map<THREE.Material, THREE.Mesh[]>();
    for (const object of scene.children) {
      if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) continue;
      const group = staticGroups.get(object.material) ?? [];
      group.push(object);
      staticGroups.set(object.material, group);
    }
    for (const [material, objects] of staticGroups) {
      if (objects.length < 2) continue;
      try {
        const geometries = objects.map(object => {
          object.updateMatrix();
          const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
          return geometry.applyMatrix4(object.matrix);
        });
        const combined = mergeGeometries(geometries);
        geometries.forEach(geometry => geometry.dispose());
        if (!combined) continue;
        objects.forEach(object => { scene.remove(object); object.geometry.dispose(); });
        const batch = new THREE.Mesh(combined, material);
        batch.castShadow = objects.some(object => object.castShadow);
        batch.receiveShadow = objects.some(object => object.receiveShadow);
        batch.matrixAutoUpdate = false;
        scene.add(batch);
      } catch {
        // Keep unmerged meshes if a geometry attribute mismatch occurs.
      }
    }
    const storyGuide = new THREE.Group();
    if (story) {
      scene.add(storyGuide);
      segment(new THREE.Vector3(0,.12,2),new THREE.Vector3(0,.12,-4),.09,pathMaterial,storyGuide);
      segment(new THREE.Vector3(0,.12,-4),new THREE.Vector3(4,.12,-4),.09,pathMaterial,storyGuide);
    }
    let lastRoute: RouteResult | undefined;
    let lastMovement: Point[] | undefined;
    let travel: THREE.Vector3[] = [], travelled = 0;
    let visible=true, frame=0, previous=performance.now();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});observer.observe(container);
    const syncSize = () => {
      const width = container.clientWidth, height = container.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(resolution());
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resize = new ResizeObserver(syncSize);
    resize.observe(container);
    syncSize();
    const target = new THREE.Vector3();
    let initialized=false;
    let sampleTime=0, sampleFrames=0;
    const position=new THREE.Vector3(), forward=new THREE.Vector3(), desired=new THREE.Vector3(), look=new THREE.Vector3();
    const upAxis=new THREE.Vector3(0,1,0);
    let yaw=0, zoom=1, dragX:number|undefined;
    const down=(event:PointerEvent)=>{dragX=event.clientX;renderer.domElement.setPointerCapture(event.pointerId);};
    const move=(event:PointerEvent)=>{if(dragX===undefined)return;yaw+=(event.clientX-dragX)*.004;dragX=event.clientX;};
    const up=()=>{dragX=undefined;};
    const wheel=(event:WheelEvent)=>{event.preventDefault();zoom=THREE.MathUtils.clamp(zoom*Math.exp(event.deltaY*.001),.6,1.7);camera.fov=58/zoom;camera.updateProjectionMatrix();};
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('lostpointercapture',up);renderer.domElement.addEventListener('wheel',wheel,{passive:false});
    function animate(now:number) {
      frame=requestAnimationFrame(animate);
      const elapsed=(now-previous)/1000;
      const dt=Math.min(elapsed,.05);previous=now;
      if(!visible||document.hidden)return;
      // Reduce resolution gradually when sustained frame times exceed the budget.
      // Ignore tab transitions and long stalls so they do not lower quality.
      if (elapsed > 0 && elapsed < .15) { sampleTime += elapsed; sampleFrames++; }
      if (sampleTime >= 3) {
        if (sampleTime / sampleFrames > 1/42 && quality > .65) {
          quality = Math.max(.65, quality - .1);
          renderer.setPixelRatio(resolution());
        }
        sampleTime=0; sampleFrames=0;
      }
      const time=now/1000;
      if(story) {
        const phase=time%16;
        storyGuide.visible=reduced.matches||phase>12;
        person.children.filter(child=>child instanceof THREE.Sprite).forEach(child=>{child.visible=phase>=7 && phase<=12;});
        const storyZ = phase < 7 ? 4 - phase * .85 : phase < 12 ? -1.95 : -1.95 - (phase - 12) * .45;
        person.position.set(0,0,reduced.matches?-1:storyZ);
        person.rotation.y=reduced.matches?0:phase>=7&&phase<12?Math.PI+Math.sin(time*1.7)*.65:Math.PI;
        if(!reduced.matches) {camera.position.x=9+Math.sin(time*.25)*1.2;camera.lookAt(0,1,0);}
      } else {
        const state=current.current;
        if(state.route!==lastRoute) {
          routeGroup.children.forEach(object=>{if(object instanceof THREE.Mesh)object.geometry.dispose();});routeGroup.clear();
          state.route?.steps.filter(step=>step.from.layer==='campus'&&step.to.layer==='campus').forEach(step=>{
            segment(vector(step.from.point,.2),vector(step.to.point,.2),.3,pathMaterial,routeGroup);
          });lastRoute=state.route;
        }
        if(state.movement!==lastMovement) {
          travel=(state.movement??[]).map(p=>vector(p));travelled=0;lastMovement=state.movement;
        }
        const point=state.point??state.route?.outdoorPath[0]?.point??[400,300];
        position.set(point[0]-400,0,point[1]-300);
        forward.set(0,0,-1);
        if(travel.length>1&&!reduced.matches) {
          travelled+=dt*18;
          let remaining=travelled;
          for(let i=1;i<travel.length;i++) {
            const length=travel[i-1].distanceTo(travel[i]);
            if(remaining<length) {position.copy(travel[i-1]).lerp(travel[i],remaining/length);forward.copy(travel[i]).sub(travel[i-1]).normalize();break;}
            remaining-=length;
          }
        }
        if(state.heading!==undefined) {const radians=state.heading*Math.PI/180;forward.set(Math.sin(radians),0,-Math.cos(radians));}
        else if(travel.length<2) {
          const next=state.route?.steps.find(step=>step.from.layer==='campus'&&step.to.layer==='campus'&&step.edge.meters>3);
          if(next)forward.copy(vector(next.to.point)).sub(vector(next.from.point)).normalize();
        }
        person.position.copy(position);person.rotation.y=Math.atan2(forward.x,forward.z);
        forward.applyAxisAngle(upAxis,yaw);
        desired.copy(position).addScaledVector(forward,-4.2); desired.y+=3.1;
        look.copy(position).addScaledVector(forward,16); look.y+=2;
        if(!initialized||reduced.matches){camera.position.copy(desired);target.copy(look);initialized=true;}
        else{camera.position.lerp(desired,1-Math.exp(-dt*5));target.lerp(look,1-Math.exp(-dt*5));}
        camera.lookAt(target);
      }
      const stopped = story && time%16 >= 7 && time%16 < 12;
      const stride=reduced.matches||stopped||(!story&&travel.length<2)?0:Math.sin(time*7)*.35;
      legs[0].rotation.x=stride;legs[1].rotation.x=-stride;arms[0].rotation.x=-stride;arms[1].rotation.x=stride;
      renderer.render(scene,camera);
    }
    frame=requestAnimationFrame(animate);
    return ()=>{
      cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
      scene.traverse(object=>{if(object instanceof THREE.Mesh)object.geometry.dispose();});
      materials.forEach(material=>{if(material instanceof THREE.SpriteMaterial)material.map?.dispose();material.dispose();});
      renderer.dispose();renderer.domElement.remove();
    };
  }, [story]);
  return <div ref={host} className={story?'story-scene':'campus-person-view'} role="img" aria-label={story?'A lost student exploring a three-dimensional campus crossroads':'Three-dimensional campus view from behind your walking avatar'}>
    {failed&&<p className="scene-fallback">3D graphics are unavailable in this browser. Use the campus overview to follow your route.</p>}
  </div>;
}
