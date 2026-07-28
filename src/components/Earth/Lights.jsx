import React from "react";

export const Lights = () => {
  return (
    <>
      {/* Sun Light (Main Directional Light) */}
      <directionalLight
        position={[6, 3, 5]}
        intensity={2.8}
        color="#ffffff"
      />
      {/* Backlight / Rim Fill for Deep Space Horizon */}
      <directionalLight
        position={[-6, -2, -4]}
        intensity={0.4}
        color="#3b82f6"
      />
      {/* Subtle Ambient Light for Dark Hemisphere Contrast */}
      <ambientLight intensity={0.12} color="#0d1b2a" />
    </>
  );
};

export default Lights;
