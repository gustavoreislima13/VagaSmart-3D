import React, { useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { ParkingSpace as ParkingSpaceType } from "../../types";
import { ParkingSpace } from "./ParkingSpace";

interface ParkingMap3DProps {
  spaces: ParkingSpaceType[];
  onSpaceClick: (space: ParkingSpaceType) => void;
}

function Scene({ spaces, onSpaceClick }: ParkingMap3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Gentle rotation on start
  useFrame((state) => {
    if (groupRef.current && state.clock.elapsedTime < 2) {
      groupRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * Math.PI) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Floor - Asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color="#374151" roughness={0.9} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, 1, -9]} castShadow receiveShadow>
        <boxGeometry args={[24, 2, 0.5]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1, 9]} castShadow receiveShadow>
        <boxGeometry args={[24, 2, 0.5]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      <mesh position={[-12, 1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 2, 18]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      <mesh position={[12, 1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 2, 18]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>

      {/* Pillars */}
      {[-8, 0, 8].map((x) =>
        [-4, 4].map((z) => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 1.5, z]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.3, 0.3, 3, 16]} />
            <meshStandardMaterial color="#d1d5db" roughness={0.7} />
            {/* Yellow warning stripes at the bottom */}
            <mesh position={[0, -1.2, 0]}>
              <cylinderGeometry args={[0.31, 0.31, 0.5, 16]} />
              <meshStandardMaterial color="#eab308" roughness={0.8} />
            </mesh>
          </mesh>
        )),
      )}

      {/* Parking Spaces */}
      {spaces.map((space) => (
        <ParkingSpace key={space.id} space={space} onClick={onSpaceClick} />
      ))}
    </group>
  );
}

export function ParkingMap3D({ spaces, onSpaceClick }: ParkingMap3DProps) {
  return (
    <div className="w-full h-[500px] rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-gray-50">
      <Canvas shadows camera={{ position: [0, 8, 10], fov: 50 }}>
        <color attach="background" args={["#f3f4f6"]} />

        <ambientLight intensity={0.5} />
        <directionalLight
          castShadow
          position={[10, 10, 5]}
          intensity={1}
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" />

        <Scene spaces={spaces} onSpaceClick={onSpaceClick} />

        <ContactShadows
          position={[0, 0.02, 0]}
          opacity={0.4}
          scale={20}
          blur={2}
          far={4}
        />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.1}
          minDistance={5}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
