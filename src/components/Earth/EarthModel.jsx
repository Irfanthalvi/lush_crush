import React, { useRef, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { AtmosphereShaderMaterial } from "./AtmosphereShader";

export const EarthModel = ({ scale = 1.8 }) => {
  const earthRef = useRef();
  const cloudsRef = useRef();

  // Load NASA / Public domain high-resolution textures
  const [dayMap, nightMap, normalMap, specularMap, cloudsMap] = useTexture([
    "/textures/earth/earth_day.jpg",
    "/textures/earth/earth_night.jpg",
    "/textures/earth/earth_normal.jpg",
    "/textures/earth/earth_specular.jpg",
    "/textures/earth/earth_clouds.png",
  ]);

  // Configure correct color spaces for maximum definition
  dayMap.colorSpace = THREE.SRGBColorSpace;
  nightMap.colorSpace = THREE.SRGBColorSpace;
  normalMap.colorSpace = THREE.NoColorSpace;
  specularMap.colorSpace = THREE.NoColorSpace;

  // GSAP Ticker driven by user scrolling, wheel ticks, and swipe gestures
  useEffect(() => {
    let currentRotationY = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let targetRotationX = 0;

    const handleWheel = (e) => {
      targetRotationY += e.deltaY * 0.0025;
      targetRotationX += (e.deltaX || 0) * 0.0025;
      targetRotationX += e.deltaY * 0.0008;
    };

    let startX = 0;
    let startY = 0;
    const handleTouchStart = (e) => {
      if (e.touches && e.touches[0]) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        const deltaX = e.touches[0].clientX - startX;
        const deltaY = e.touches[0].clientY - startY;
        targetRotationY += deltaX * 0.007;
        targetRotationX += deltaY * 0.007;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }
    };

    const scrollContainer = document.querySelector(".overflow-y-auto");
    const handleContainerScroll = () => {
      if (scrollContainer) {
        const scrollTop = scrollContainer.scrollTop;
        targetRotationY = scrollTop * 0.005;
        targetRotationX = scrollTop * 0.0018;
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleContainerScroll, { passive: true });
    }

    const onTick = () => {
      currentRotationY += (targetRotationY - currentRotationY) * 0.09;
      currentRotationX += (targetRotationX - currentRotationX) * 0.09;

      if (earthRef.current) {
        earthRef.current.rotation.y = currentRotationY;
        earthRef.current.rotation.x = currentRotationX;
      }
      if (cloudsRef.current) {
        cloudsRef.current.rotation.y = currentRotationY * 1.15;
        cloudsRef.current.rotation.x = currentRotationX + currentRotationY * 0.04;
      }
    };

    gsap.ticker.add(onTick);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      if (scrollContainer) {
        scrollContainer.removeEventListener("scroll", handleContainerScroll);
      }
      gsap.ticker.remove(onTick);
    };
  }, []);

  return (
    <group scale={scale}>
      {/* 1. Realistic NASA Surface Earth Mesh */}
      <mesh ref={earthRef} castShadow receiveShadow>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          map={dayMap}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.85, 0.85)}
          roughnessMap={specularMap}
          roughness={0.3}
          metalness={0.15}
          emissiveMap={nightMap}
          emissive={new THREE.Color("#ffaa66")}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* 2. Transparent Cloud Layer */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[1.015, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={0.7}
          blending={THREE.NormalBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3. Outer Atmospheric Rayleigh Haze */}
      <mesh>
        <sphereGeometry args={[1.04, 64, 64]} />
        <shaderMaterial
          attach="material"
          args={[AtmosphereShaderMaterial]}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
        />
      </mesh>
    </group>
  );
};

export default EarthModel;
