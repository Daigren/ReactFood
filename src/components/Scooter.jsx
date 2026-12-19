import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';
import LiquidGlass from 'liquid-glass-react';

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

function MyButton({ children, top, left, right, bottom, onClick }) {
  return (
    <div className='diamondGlass' style={{ position: 'absolute', top, left, right, bottom, zIndex: 10, width: 'max-content' }}>
      <LiquidGlass
        key={typeof children === 'string' ? children : undefined}
        displacementScale={64}
        blurAmount={0.1}
        saturation={200}
        aberrationIntensity={0.5}
        elasticity={0.5}
        cornerRadius={100}
        padding="10px 24px"
        style={{ position: 'absolute', top: 0, left: 0, width: 'max-content', whiteSpace: 'nowrap' }}
        onClick={onClick}
      >
        <span className='scooterButton' style={{ fontWeight: 350 }}>
          {children}
        </span>
      </LiquidGlass>
    </div>
  );
}

export default function Scene() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <div className='glow'/>
        <MyButton top="100px" left="200px">
          Доставка за 15 минут
        </MyButton>
        <MyButton top="230px" left="700px">
          Вкусные бургеры
        </MyButton>
        <MyButton top="400px" left="200px">
          Профи на байках
        </MyButton>
        <MyButton top="530px" left="700px">
          Вежливость - наш девиз
        </MyButton>
      <Canvas camera={{ position: [-2, 1, 1.5], fov: 50 }}>
        <Suspense fallback={null}>
          <Environment preset="city" />
          <InteractiveModel />
        </Suspense>
      </Canvas>
    </div>
  );
}