import React, { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import Lenis from "lenis";
import EarthModel from "./EarthModel";
import Lights from "./Lights";
import StarsBackground from "./StarsBackground";
import { useResponsiveEarth } from "@/hooks/useResponsiveEarth";

useTexture.preload("/textures/earth/earth_day.jpg");
useTexture.preload("/textures/earth/earth_night.jpg");
useTexture.preload("/textures/earth/earth_normal.jpg");
useTexture.preload("/textures/earth/earth_specular.jpg");
useTexture.preload("/textures/earth/earth_clouds.png");
useTexture.preload("/textures/earth/stars.jpg");

function EarthCanvasContent() {
  const { scale, position } = useResponsiveEarth();

  return (
    <>
      <Lights />
      <StarsBackground />
      <group position={position}>
        <EarthModel scale={scale} />
      </group>
    </>
  );
}

export const EarthScene = () => {
  // Lenis smooth scroll initialization for smooth performance on iOS / Desktop
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full bg-[#020617] overflow-hidden pointer-events-none select-none -z-10">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 1000 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        dpr={[1, 2]}
        className="w-full h-full"
      >
        <Suspense fallback={null}>
          <EarthCanvasContent />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default EarthScene;
