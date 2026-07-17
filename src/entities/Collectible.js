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
        emissive: 0x5a4300,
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
    const b = this.bounds - 1;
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
