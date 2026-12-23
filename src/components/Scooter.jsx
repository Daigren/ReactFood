import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveModel() {
  const groupRef = useRef(null);
  const { scene } = useGLTF('/scooter.glb');

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime;
    const scrollY = window.scrollY;

    const threshold = 400;
    const isScrolled = scrollY > threshold;
    const targetX = isScrolled ? -1.2 : 1.2;

    groupRef.current.position.x = THREE.MathUtils.damp(
      groupRef.current.position.x,
      targetX,
      16,
      delta
    );

    const scrollOffsetY = THREE.MathUtils.clamp(scrollY * 0.002, 0, 1.5);
    const targetY = -0.6 + scrollOffsetY + Math.sin(t * 2) * 0.02;

    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetY,
      12,
      delta
    );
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
      0.5,
      delta
    );
  });

  return (
    <group ref={groupRef} position={[0, -0.6, 0]}>
        <primitive object={scene} scale={1} />
    </group>
  );
}

export default function Scooter() {

    return (
        <div className='scooterCanvas'>
            <Canvas
                camera={{ position: [0, 0.8, 3.5], fov: 45 }}
                eventSource={document.body}
                eventPrefix="client"
            >
                <Suspense fallback={null}>
                    <Environment preset="city"/>
                    <InteractiveModel />
                </Suspense>
            </Canvas>
        </div>
        
    )   
}