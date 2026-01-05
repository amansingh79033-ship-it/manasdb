import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Grid as DreiGrid } from '@react-three/drei';
import * as THREE from 'three';

const ASSET_COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981'];

const isWebGLAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!(window.WebGLRenderingContext && gl);
  } catch (e) {
    return false;
  }
};

const AssetNodes = () => {
  const groupRef = useRef<THREE.Group>(null!);

  // Create deterministic positions for "Property Assets"
  const nodes = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 40; i++) {
      temp.push({
        position: [
          THREE.MathUtils.randFloatSpread(100),
          Math.random() * 20 + 2,
          THREE.MathUtils.randFloatSpread(100)
        ] as [number, number, number],
        color: ASSET_COLORS[Math.floor(Math.random() * ASSET_COLORS.length)],
        scale: Math.random() * 0.5 + 0.2,
        rotationSpeed: Math.random() * 0.01
      });
    }
    return temp;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const scrollY = window.scrollY;
    // Parallax and movement logic
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -scrollY * 0.02, 0.1);
    groupRef.current.rotation.y += delta * 0.05;

    // Tilt group based on mouse
    const targetX = state.pointer.y * 0.1;
    const targetY = state.pointer.x * 0.1;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.1);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, -targetY, 0.1);
  });

  return (
    // @ts-ignore
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        // @ts-ignore
        <mesh key={i} position={node.position} rotation={[Math.random(), Math.random(), 0]}>
          {/* @ts-ignore */}
          <boxGeometry args={[node.scale, node.scale * 4, node.scale]} />
          {/* @ts-ignore */}
          <meshStandardMaterial
            color={node.color}
            transparent
            opacity={0.3}
            emissive={node.color}
            emissiveIntensity={2}
          />
        </mesh>
      ))}
    </group>
  );
};

const NeuralEstateGrid = () => {
  const gridRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    if (!gridRef.current) return;
    const scrollY = window.scrollY;
    // Camera movement simulation through the grid
    gridRef.current.position.z = (scrollY * 0.05) % 20;

    // Tilt based on mouse
    const targetX = state.pointer.y * 0.05 + 0.5; // Slight base angle
    gridRef.current.rotation.x = THREE.MathUtils.lerp(gridRef.current.rotation.x, targetX, 0.1);
  });

  return (
    // @ts-ignore
    <group ref={gridRef}>
      <DreiGrid
        args={[200, 200]}
        sectionSize={10}
        sectionColor="#8b5cf6"
        sectionThickness={1.5}
        cellSize={2}
        cellColor="#1e293b"
        cellThickness={1}
        infiniteGrid
        fadeDistance={100}
        fadeStrength={5}
      />
    </group>
  );
};

const Scene3D = () => {
  const [webglSupported] = useState(() => isWebGLAvailable());

  return (
    <div className="absolute inset-0 -z-10 bg-[#020617] overflow-hidden">
      {webglSupported ? (
        <Canvas camera={{ position: [0, 15, 40], fov: 50 }} gl={{ antialias: true, alpha: true }}>
          {/* @ts-ignore */}
          <fog attach="fog" args={['#020617', 10, 90]} />
          {/* @ts-ignore */}
          <ambientLight intensity={0.5} />
          {/* @ts-ignore */}
          <pointLight position={[10, 20, 10]} intensity={2} color="#8b5cf6" />

          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <AssetNodes />
          </Float>

          <NeuralEstateGrid />

          {/* Subtle Scanning Line */}
          {/* @ts-ignore */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            {/* @ts-ignore */}
            <planeGeometry args={[200, 0.5]} />
            {/* @ts-ignore */}
            <meshBasicMaterial color="#10b981" transparent opacity={0.2} />
          </mesh>
        </Canvas>
      ) : (
        /* Blueprint Pattern Fallback for Non-WebGL Environments */
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `
            linear-gradient(to right, #1e293b 1px, transparent 1px),
            linear-gradient(to bottom, #1e293b 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}>
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-violet-600/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
        </div>
      )}

      {/* Consistent Vignette and Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_transparent_0%,_#020617_100%)] opacity-80 pointer-events-none" />
    </div>
  );
};

export default Scene3D;