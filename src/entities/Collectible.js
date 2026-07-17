import * as THREE from 'three';

/**
 * A spinning gold cube the player can pick up. Emits nothing itself; the Game
 * checks for collisions and calls respawn()/collect().
 */
export class Collectible {
  constructor(scene, bounds) {
    this.bounds = bounds;
    this.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.6, 0.6),
      new THREE.MeshStandardMaterial({
        color: 0xffd54a,
        emissive: 0xffb300,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.6,
      }),
    );
    this.mesh.castShadow = true;
    scene.add(this.mesh);
    this.respawn();
  }

  get position() {
    return this.mesh.position;
  }

  respawn() {
    // Keep pickups near the centre of the arena so they stay within the
    // camera's view and don't get lost against the fog at the far edges.
    const b = Math.min(this.bounds - 1, 9);
    this.mesh.position.set(
      THREE.MathUtils.randFloatSpread(2 * b),
      0.6,
      THREE.MathUtils.randFloatSpread(2 * b),
    );
  }

  update(dt) {
    this.mesh.rotation.y += dt * 2;
    this.mesh.position.y = 0.6 + Math.sin(performance.now() * 0.004) * 0.15;
  }
}
