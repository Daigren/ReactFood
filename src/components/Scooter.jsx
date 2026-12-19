import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveModel() {
  const groupRef = useRef(null);
  const { scene } = useGLTF('/scooter_2.glb');

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime;

    groupRef.current.position.y = -0.6 + Math.sin(t * 2) * 0.02;
    groupRef.current.rotation.z = Math.sin(t * 1.5) * 0.02;

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      state.pointer.x * 0.35,
      0.5,
      delta
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      -state.pointer.y * 0.25,
      1,
      delta
    );
  });

  return (
    <group ref={groupRef} position={[0, -0.6, 0]}>
        <primitive object={scene} scale={1} />
    </group>
  );
}

export default function Scene() {
  return (
    <div style={{ width: '100%', height: '100%' }}>
        <div>
          <a className='scooterButton'>15 минут</a>
        </div>
        <div className='glow'/>
      <Canvas camera={{ position: [-2, 1, 1.5], fov: 50 }}>
        <Suspense fallback={null}>
          <Environment preset="city" />
          <InteractiveModel />
        </Suspense>
      </Canvas>
    </div>
  );
}