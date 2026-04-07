import React, { useState } from "react";
import { useSpring, a } from "@react-spring/three";
import { Text } from "@react-three/drei";
import { ParkingSpace as ParkingSpaceType } from "../../types";

interface ParkingSpaceProps {
  space: ParkingSpaceType;
  onClick: (space: ParkingSpaceType) => void;
}

export function ParkingSpace({ space, onClick }: ParkingSpaceProps) {
  const [hovered, setHovered] = useState(false);

  // Colors: Green (Available), Red (Occupied), Blue (Selected/Mine)
  const getColor = () => {
    if (space.status === "mine") return "#3b82f6"; // blue-500
    if (space.status === "occupied") return "#ef4444"; // red-500
    return "#22c55e"; // green-500
  };

  const { position, color, scale } = useSpring({
    position: [
      space.position[0],
      hovered && space.status === "available" ? 0.2 : 0.05,
      space.position[2],
    ] as [number, number, number],
    color: hovered && space.status === "available" ? "#4ade80" : getColor(), // lighter green on hover
    scale:
      hovered && space.status === "available" ? [1.05, 1.05, 1.05] : [1, 1, 1],
    config: { mass: 1, tension: 280, friction: 60 },
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (space.status === "available") {
      onClick(space);
    }
  };

  return (
    <a.group
      position={position}
      scale={scale as any}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        if (space.status === "available") {
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={handleClick}
    >
      {/* Yellow Parking Lines */}
      <mesh position={[-0.95, 0.01, 0]}>
        <boxGeometry args={[0.1, 0.02, 4]} />
        <meshStandardMaterial color="#eab308" roughness={0.8} />
      </mesh>
      <mesh position={[0.95, 0.01, 0]}>
        <boxGeometry args={[0.1, 0.02, 4]} />
        <meshStandardMaterial color="#eab308" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.01, -1.95]}>
        <boxGeometry args={[2, 0.02, 0.1]} />
        <meshStandardMaterial color="#eab308" roughness={0.8} />
      </mesh>

      {/* The parking spot box */}
      <a.mesh castShadow receiveShadow position={[0, 0.02, 0]}>
        <boxGeometry args={[1.8, 0.05, 3.8]} />
        <a.meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </a.mesh>

      {/* Space Number Text */}
      <Text
        position={[0, 0.06, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {space.number}
      </Text>

      {/* Floor Text */}
      <Text
        position={[0, 0.06, 0.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {space.block}
      </Text>
    </a.group>
  );
}
