import { useState, useEffect } from "react";

export function useResponsiveEarth() {
  const [config, setConfig] = useState({
    scale: 1.8,
    position: [1.5, 0, 0],
    cameraZ: 6,
  });

  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const aspect = width / height;
      const cameraZ = 5.5;

      // Calculate viewport boundary values in Three.js units
      const visibleHeight = 2 * cameraZ * Math.tan((45 * Math.PI) / 360);
      const visibleWidth = visibleHeight * aspect;

      // Fit Earth within height with comfortable margins (top, bottom, and right)
      const targetScale = Math.min(2.6, visibleHeight * 0.42);

      if (width < 768) {
        // Mobile / Tablet portrait: Centered behind the form card
        const mobileScale = Math.min(1.7, visibleWidth * 0.36);
        setConfig({
          scale: mobileScale,
          position: [0, 0, 0],
          cameraZ: cameraZ,
        });
      } else {
        // Desktop / Laptop: Position centered behind right form column
        // but cap positionX to guarantee a safe margin on the right edge
        setConfig({
          scale: targetScale,
          position: [-0.0, 0, 0],
          cameraZ: cameraZ,
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return config;
}
