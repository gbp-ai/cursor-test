import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

/**
 * A heightmapped terrain generated from fractal Perlin noise.
 *
 * The same octave-summed noise function is used both to displace the mesh
 * vertices and to answer `getHeightAt(x, z)`, so the character can walk on the
 * surface analytically (no raycasting needed).
 */
export class Terrain {
  constructor(scene, { size = 240, segments = 240, seed = 42 } = {}) {
    this.size = size;
    this.segments = segments;
    this.noise = new ImprovedNoise();
    this.seed = seed;

    // Noise shaping parameters.
    this.octaves = 5;
    this.baseFrequency = 0.012;
    this.baseAmplitude = 14;
    this.lacunarity = 2.0;
    this.gain = 0.5;

    this.mesh = this._build();
    scene.add(this.mesh);
  }

  /** Analytic terrain height at world coordinates (x, z). */
  getHeightAt(x, z) {
    let amplitude = this.baseAmplitude;
    let frequency = this.baseFrequency;
    let height = 0;
    for (let o = 0; o < this.octaves; o++) {
      height += amplitude * this.noise.noise(x * frequency, z * frequency, this.seed);
      amplitude *= this.gain;
      frequency *= this.lacunarity;
    }
    return height;
  }

  /** Half-extent the character/camera should stay within. */
  get bounds() {
    return this.size / 2 - 2;
  }

  _build() {
    const geometry = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments);
    geometry.rotateX(-Math.PI / 2);

    const pos = geometry.attributes.position;
    const colors = [];
    const low = new THREE.Color(0x3b6b3a); // grass
    const mid = new THREE.Color(0x6f6350); // dirt/rock
    const high = new THREE.Color(0xe8ecf2); // snow
    const c = new THREE.Color();

    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = this.getHeightAt(pos.getX(i), pos.getZ(i));
      pos.setY(i, y);
      if (y < min) min = y;
      if (y > max) max = y;
    }

    const range = max - min || 1;
    for (let i = 0; i < pos.count; i++) {
      const t = (pos.getY(i) - min) / range;
      if (t < 0.5) {
        c.copy(low).lerp(mid, t / 0.5);
      } else {
        c.copy(mid).lerp(high, (t - 0.5) / 0.5);
      }
      colors.push(c.r, c.g, c.b);
    }

    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1.0,
      metalness: 0.0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    return mesh;
  }
}
