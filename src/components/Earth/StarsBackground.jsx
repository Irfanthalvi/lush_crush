import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars as DreiStars, useTexture } from "@react-three/drei";
import * as THREE from "three";

export const StarsBackground = () => {
  const starsRef = useRef();
  const spaceTexture = useTexture("/textures/earth/stars.jpg");

  useFrame((state, delta) => {
    if (starsRef.current) {
      starsRef.current.rotation.y -= delta * 0.012;
      starsRef.current.rotation.x -= delta * 0.005;
    }
  });

  return (
    <group ref={starsRef}>
      {/* Background Starfield Skybox */}
      <mesh>
        <sphereGeometry args={[90, 64, 64]} />
        <meshBasicMaterial map={spaceTexture} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Drei Twinkling Star Particles for Extra Depth */}
      <DreiStars
        radius={70}
        depth={40}
        count={3500}
        factor={4}
        saturation={0.5}
        fade
        speed={1.2}
      />
    </group>
  );
};

export default StarsBackground;
