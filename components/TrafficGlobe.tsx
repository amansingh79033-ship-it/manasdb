import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Visitor } from '../types';
import { MousePointer2, Globe } from 'lucide-react';

const isWebGLAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!(window.WebGLRenderingContext && gl);
  } catch (e) {
    return false;
  }
};

const getPositionFromLatLng = (lat: number, lng: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = (radius * Math.sin(phi) * Math.sin(theta));
  const y = (radius * Math.cos(phi));
  return [x, y, z] as [number, number, number];
};

const GlobePoints = () => {
  const ref = useRef<THREE.Points>(null!);
  const particles = useMemo(() => {
    const count = 3500;
    const points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 4;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      points[i * 3] = x;
      points[i * 3 + 1] = y;
      points[i * 3 + 2] = z;
    }
    return points;
  }, []);

  useFrame((state, delta) => {
    ref.current.rotation.y += delta * 0.05;
  });

  return (
    // @ts-ignore
    <group>
      <Points ref={ref} positions={particles} stride={3} frustumCulled={false}>
        <PointMaterial transparent color="#3b82f6" size={0.025} sizeAttenuation={true} depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.6} />
      </Points>
      {/* @ts-ignore */}
      <mesh>
        {/* @ts-ignore */}
        <sphereGeometry args={[3.95, 32, 32]} />
        {/* @ts-ignore */}
        <meshBasicMaterial color="#0f172a" transparent opacity={0.9} />
      {/* @ts-ignore */}
      </mesh>
    {/* @ts-ignore */}
    </group>
  );
};

const UserMarker: React.FC<{ lat: number; lng: number; id: string }> = ({ lat, lng, id }) => {
    const pos = getPositionFromLatLng(lat, lng, 4.1);
    const meshRef = useRef<THREE.Mesh>(null!);
    const [scale, setScale] = useState(0);

    useFrame((state, delta) => {
       if (scale < 1) setScale(s => Math.min(s + delta * 2, 1));
       if (meshRef.current) {
         const t = state.clock.getElapsedTime();
         const idSeed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
         const scalePulse = 1 + Math.sin(t * 1.5 + idSeed) * 0.08;
         meshRef.current.scale.set(scale * scalePulse, scale * scalePulse, scale * scalePulse);
       }
    });

    return (
        // @ts-ignore
        <mesh ref={meshRef} position={pos}>
            {/* @ts-ignore */}
            <sphereGeometry args={[0.08, 16, 16]} />
            {/* @ts-ignore */}
            <meshBasicMaterial color="#10b981" toneMapped={false} />
            <Html distanceFactor={15} style={{ pointerEvents: 'none' }}>
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping opacity-60" />
            </Html>
        {/* @ts-ignore */}
        </mesh>
    );
};

const InteractiveGlobe = ({ visitors, onClick }: { visitors: Visitor[], onClick: () => void }) => {
    const groupRef = useRef<THREE.Group>(null!);
    useFrame((state, delta) => {
        groupRef.current.rotation.y += delta * 0.1;
    });
    return (
        // @ts-ignore
        <group ref={groupRef} onClick={(e) => { e.stopPropagation(); onClick(); }}>
            <GlobePoints />
            {visitors.map(v => (
                <UserMarker key={v.id} id={v.id} lat={v.coordinates[0]} lng={v.coordinates[1]} />
            ))}
        {/* @ts-ignore */}
        </group>
    );
};

const TrafficGlobe: React.FC<{ visitors: Visitor[]; onInteract: () => void }> = ({ visitors, onInteract }) => {
  const [webglSupported] = useState(() => isWebGLAvailable());

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-950/50 relative border border-slate-800 group cursor-pointer shadow-inner shadow-black/50">
      <div className="absolute top-4 left-4 z-10 pointer-events-none select-none">
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-emerald-400 font-mono text-[10px] tracking-widest font-bold">LIVE GLOBE</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">REAL-TIME MAP</span>
        </div>
      </div>

      {webglSupported ? (
        <Canvas camera={{ position: [0, 2, 9], fov: 45 }}>
            {/* @ts-ignore */}
            <fog attach="fog" args={['#020617', 5, 15]} />
            {/* @ts-ignore */}
            <ambientLight intensity={0.5} />
            {/* @ts-ignore */}
            <pointLight position={[10, 10, 10]} intensity={1} />
            <InteractiveGlobe visitors={visitors} onClick={onInteract} />
        </Canvas>
      ) : (
        /* Static 2D Data Map Fallback */
        <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-950/80">
            <div className="relative mb-8">
                <Globe className="w-32 h-32 text-blue-500/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 border-2 border-blue-500/30 rounded-full animate-ping" />
                </div>
            </div>
            <div className="space-y-4 w-full max-w-xs">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center border-b border-slate-800 pb-2">Active Node Registry</h4>
                {visitors.slice(0, 5).map(v => (
                    <div key={v.id} className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                        <span className="flex items-center gap-2">
                            <span className="w-1 h-1 bg-emerald-500 rounded-full" />
                            {v.location}
                        </span>
                        <span className="text-slate-700">{v.ip}</span>
                    </div>
                ))}
            </div>
        </div>
      )}

      <div className="absolute bottom-4 right-4 z-10 pointer-events-none opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out">
         <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/50 shadow-xl">
            <MousePointer2 className="w-3 h-3 text-violet-400" />
            <span className="text-[10px] text-slate-300 font-medium tracking-wide uppercase">View Metrics</span>
         </div>
      </div>
    </div>
  );
};

export default TrafficGlobe;