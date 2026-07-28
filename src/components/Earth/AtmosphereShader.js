import * as THREE from "three";

export const AtmosphereShaderMaterial = {
  uniforms: {
    color: { value: new THREE.Color("#4ca1af") },
    glowColor: { value: new THREE.Color("#00d2ff") },
    power: { value: 3.5 },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 modelViewPosition = modelViewMatrix * vec4(position, 1.0);
      vPosition = modelViewPosition.xyz;
      gl_Position = projectionMatrix * modelViewPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 color;
    uniform vec3 glowColor;
    uniform float power;
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vec3 viewVector = normalize(-vPosition);
      float intensity = pow(1.0 - abs(dot(vNormal, viewVector)), power);
      vec3 finalColor = mix(color, glowColor, intensity);
      gl_FragColor = vec4(finalColor, intensity * 0.85);
    }
  `,
};
